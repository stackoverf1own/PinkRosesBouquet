"""Capture the site's canvas at exact timestamps and pipe frames to FFmpeg."""

import argparse
import base64
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def export(args):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        from imageio_ffmpeg import get_ffmpeg_exe

        ffmpeg = get_ffmpeg_exe()

    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    # A temporary file prevents a failed export from replacing an earlier video.
    partial = output.with_suffix(".partial.mp4")
    command = [
        ffmpeg,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        str(args.fps),
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "16",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(partial),
    ]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.browser)
        page = browser.new_page(
            viewport={"width": args.width, "height": args.width * 16 // 9},
            device_scale_factor=1,
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("window.bouquetExport = true;")
        page.goto((ROOT / "index.html").as_uri())
        if errors or not page.evaluate("typeof drawAt === 'function'"):
            raise RuntimeError("Could not load script.js. " + " ".join(errors))

        # Extend the default duration for a long personalized closing message.
        duration = (
            args.seconds
            or page.evaluate("""() => Math.ceil(Math.max(15,
            messageStart + (Array.from(ending).length + 1) / lettersPerSecond + 1.5))""")
        )
        count = round(duration * args.fps)
        try:
            with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
                for index in range(count):
                    if index % args.fps == 0:
                        print(f"Frame {index + 1} / {count}", flush=True)
                    data = page.evaluate(
                        """seconds => {
                        drawAt(seconds);
                        return document.querySelector('canvas').toDataURL('image/jpeg', 0.98).split(',')[1];
                    }""",
                        index / args.fps,
                    )
                    encoder.stdin.write(base64.b64decode(data))
                encoder.stdin.close()
                if encoder.wait():
                    raise RuntimeError(
                        "FFmpeg failed. Check the encoder messages above."
                    )
            partial.replace(output)
        finally:
            partial.unlink(missing_ok=True)
            browser.close()
    print(f"Saved {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--width", type=int, default=1080, choices=[360, 540, 720, 1080]
    )
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--seconds", type=float, help="Override automatic duration")
    parser.add_argument("--browser", help="Optional path to a Chromium executable")
    parser.add_argument("--output", type=Path, default=ROOT / "reel.mp4")
    args = parser.parse_args()
    if args.fps <= 0 or (args.seconds is not None and not args.seconds * args.fps >= 1):
        parser.error("Choose a positive frame rate and at least one frame.")
    if args.output.suffix.lower() != ".mp4":
        parser.error("Use an .mp4 output filename.")
    export(args)
