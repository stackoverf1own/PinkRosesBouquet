# 🌹 PinkRosesBouquet

A single pink rose fills the screen. The camera pulls back to reveal a silver bow and gift tag, then six more roses appear as petals fall. A dedication types itself beneath the bouquet.

**HTML Canvas · Vanilla JavaScript · Works offline · Ready for GitHub Pages**

[Quick start](#quick-start) · [Personalize](#personalize) · [Publish on GitHub Pages](#publish-on-github-pages) · [Export a Reel](#export-a-reel) · [Troubleshooting](#troubleshooting)

## Quick start

1. Extract the ZIP. Open the folder containing **index.html** in VS Code.
2. Double-click **index.html** to open it in a browser. The animation starts automatically.
3. Click the bouquet or the **↻** button to replay. Keyboard users can Tab to the button and press Enter.
4. Edit a file, save it, then refresh the browser.

The browser draws every frame locally. The website needs only the first three files below. You can delete the entire tools folder if you never plan to export a video.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Browser tab title, page language, canvas and replay button |
| [style.css](style.css) | Page layout, canvas sizing and button appearance |
| [script.js](script.js) | Messages, ASCII artwork, colors, rose placement and timing |
| [README.md](README.md) | This guide |
| [tools/export_reel.py](tools/export_reel.py) | Optional local video exporter |
| [tools/requirements.txt](tools/requirements.txt) | Python dependencies for video export only |
| .gitignore | Keeps the local Python environment and MP4 exports out of normal Git commits |

## Personalize

### 1. Change the browser tab title

In **index.html**, find this line.

```html
<title>For You · ASCII Roses</title>
```

Replace the text between the tags. For example, use `<title>Happy Birthday, Mira!</title>`. The title appears in the browser tab. The opening sentence inside the bouquet is a separate setting.

If you translate the site, update `<html lang="en">`, the canvas description in `aria-label`, and the button's `aria-label` and `title`. The button title is the tooltip shown when you hover.

### 2. Change the words in the animation

At the top of **script.js**, edit the values inside the quotes.

```javascript
const intro = "Real flowers die. These don't.";
const ending = "Yours, forever.";
const tag = "for you";
const petalCount = 75;
const messageStart = 11.6;
const lettersPerSecond = 10;
const heart = "♥";
```

| Setting | Where it appears or what it controls |
| --- | --- |
| `intro` | Opening line above the bouquet during the zoom out |
| `ending` | Text typed beneath the ribbon |
| `tag` | Small angled gift tag attached to the bow |
| `petalCount` | Number of drifting petals. Use a nonnegative integer, or 0 to hide them |
| `messageStart` | Seconds from the start until the closing line begins |
| `lettersPerSecond` | Typing speed. Use a positive number |
| `heart` | Symbol after the closing line. Use an empty string to hide it |

**Birthday example** — replace the three existing lines in place. Declaring them twice will stop the script.

```javascript
const intro = "I picked these just for you.";
const ending = "Happy birthday, Mira!";
const tag = "To Mira";
```

Save and refresh. No build or video export is needed. For the easiest reading, keep the tag under 10 characters and each message on one line. Long lines compress to fit. An empty string such as `const intro = "";` hides that text. An empty ending also hides the heart.

Use straight quotes in code. Apostrophes work inside double quotes. To include double quotes in the message, use single quotes around it, as in `const intro = 'You said "roses".';`.

### 3. Adjust colors and layout

Use **Ctrl+F** or **Cmd+F** to find a value. Change one color at a time and refresh.

| File | Search for | Changes |
| --- | --- | --- |
| script.js | `#ffbbdf` and `#ff5099` | Petal edge and inner letter colors |
| script.js | `#60ac86` and `#54bb93` | Stems and greenery |
| script.js | `#fff1dd` | Ribbon lettering |
| script.js | `#ff6399` | Falling petals |
| script.js | `#ffe1ec` and `#ff4687` | Message and closing heart |
| script.js | `bg.addColorStop` | Gradient painted on the canvas |
| style.css | `button {` | Replay button size, color and position |
| style.css | `button:hover` | Hover and keyboard focus appearance |

The body background is behind the canvas. To change the visible scene, edit the gradient in **script.js**. To move the replay button to the lower left, change `right: 18px;` to `left: 18px;` in **style.css**.

### 4. Adjust rose placement and timing

In **script.js**, find `const flowers`. Each row uses the order **[x, y, scale, angle in radians, start in seconds]**. The center of the canvas is the origin. Positive x moves right and positive y moves down.

For example, `[-108, -220, .86, -.24, 3]` places a rose above and left of center. Change the last value to `4` to start one second later. The final row starts at `-2` so the main rose is already open in the first frame. Later rows are drawn in front of earlier ones.

The function `rose()` builds the petal textures. The function `drawAt(t)` paints the full scene at a specific time in seconds. Browser playback and the optional exporter both call this function. Keep its name if you want to export videos.

## Publish on GitHub Pages

The following steps create a project website using a public repository and the browser upload interface. No terminal, Python installation or build step is needed.

> **Before publishing** — the website and the source of a public repository are visible to others. Check names and personal messages. Never upload passwords, tokens or private files.

### Create and upload

1. Sign in to GitHub and open [New repository](https://github.com/new).
2. Name it **flower-bouquet**, choose **Public** and select **Create repository**. Leave the automatic README option off if uploading this guide.
3. In the empty repository, follow **uploading an existing file**. For an existing repository, choose **Add file → Upload files**.
4. Drag **index.html**, **style.css** and **script.js** into the upload area together. You can include **README.md**. Keep the optional tools locally unless you want to share the exporter source.
5. Commit to the **main** branch. Confirm you can see all three site files at the repository's top level. Upload the extracted files directly. A ZIP or an extra enclosing folder will prevent the root URL from finding the page.

### Enable Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch** for **Source**.
3. Select **main** and **/(root)**. If your branch has a different name, choose the one containing the files.
4. Select **Save**. Check the **Actions** tab for deployment progress.
5. Return to **Settings → Pages** and select **Visit site** when it appears. A project named flower-bouquet normally has an address like `https://YOUR-USERNAME.github.io/flower-bouquet/`. Use the actual URL GitHub displays.

Open the link on a phone before sharing it. The stylesheet and script use relative paths so the repository name can change without editing the HTML.

### Update after publishing

Open the file in GitHub, select the pencil icon, edit it and commit to the publishing branch. Alternatively, upload the updated file to the same location. Wait for the new deployment to finish and refresh the site. The link stays the same.

Official guides — [Create a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) · [Select a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Export a Reel

**Optional.** Python opens your local index.html in headless Chromium, requests exact timestamps from the JavaScript animation, then streams the canvas frames to FFmpeg. The result includes the customized artwork and dedication. The browser title, replay button and other content outside the canvas are excluded.

Default output is a silent **1080 × 1920**, **9:16**, **30 fps** H.264 video named **reel.mp4**. The standard animation lasts 15 seconds in the export. Longer closing messages can extend the recording. On the website, petals keep drifting until you replay or leave.

### First-time setup

Install Python 3.11 or 3.12. Open a terminal in the folder containing **index.html**. The first setup downloads dependencies and a browser. The exporter uses FFmpeg from your PATH if available, otherwise it uses the executable supplied by imageio-ffmpeg.

**Windows PowerShell**

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r tools/requirements.txt
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe tools/export_reel.py
```

**macOS or Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r tools/requirements.txt
python -m playwright install chromium
python tools/export_reel.py
```

### Create more videos

After editing the site, save your changes and repeat only the final export command. Choose another filename to keep an existing video. A successful export replaces the chosen output file.

The examples below assume an active virtual environment. On Windows you can use `.\.venv\Scripts\python.exe` in place of `python`.

| Goal | Command |
| --- | --- |
| Quick draft | `python tools/export_reel.py --width 360 --fps 15 --output draft.mp4` |
| Longer ending | `python tools/export_reel.py --seconds 20 --output longer.mp4` |
| 720 × 1280 copy | `python tools/export_reel.py --width 720 --output story.mp4` |
| Use an installed Chromium executable | `python tools/export_reel.py --browser "/path/to/chromium"` |
| List all options | `python tools/export_reel.py --help` |

Width choices are 360, 540, 720 and 1080. All keep the 9:16 aspect ratio. An explicit duration overrides automatic timing, so check that the last line finishes. The exporter reads local files. Download any changes made directly on GitHub before recording.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Blank page after a text change | Open the browser console with F12. Check for missing quotes, curly quotation marks or duplicate constants. |
| GitHub Pages shows 404 | Check that lowercase index.html is at the root of the selected branch, then check Actions for a completed deployment. |
| Page loads without animation or styling | Check the exact capitalization of style.css and script.js. Keep the relative links in index.html. |
| Previous message still appears | Confirm the deployment finished. Hard-refresh with Ctrl+F5 or Cmd+Shift+R. |
| Chromium executable missing | Run the Playwright install command with the same Python interpreter used for export, or specify an installed browser with --browser. |
| FFmpeg reports an unknown encoder | Check that your system FFmpeg includes libx264. |
| MP4 file is locked | Close the video player or choose a different output filename. |
