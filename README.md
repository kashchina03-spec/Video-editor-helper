# Shiva CutLab Contrast Checker

A small web app for video editors. Upload a screenshot from a doctor's video. The app finds the main colours and tells you which text colour and card colour are easy to read.

**Your screenshot never leaves your device.** Everything runs in your browser.

**Live app:** https://kashchina03-spec.github.io/Video-editor-helper/

## How to use it (5 steps)

1. Tap **Choose a screenshot** (or drag and drop it).
2. Look at the preview. It shows a lower-third, a stat card and a caption bar on your screenshot.
3. Tap a colour pair in **Best colour pairs**. Choose **Excellent** (7:1 or more) for captions. **Good** (4.5:1 or more) is fine for big text. Never use **Bad**.
4. Change the colours by hand if you want. The ratio and verdict update at once.
5. Tap **Copy full palette** and paste the hex codes into Premiere Pro, CapCut, DaVinci Resolve, Alight Motion or Nova.

## Get the Android APK

CircleCI builds the APK for you on every push to `main`.

1. Open CircleCI and go to Projects, then Video-editor-helper.
2. Open the newest run on `main`. Wait until the `build-apk` job is green. The first build can take 5 to 10 minutes.
3. Open the `build-apk` job and tap the **Artifacts** tab.
4. Download `apk/ShivaCutLab-debug.apk`.
5. Open the file on your phone. Android will ask you to allow "install unknown apps". Allow it for your browser or file manager, then tap Install.

This is a debug APK. It is fine for your own phone. It is not for the Play Store.

## Run it on your computer

1. Download or clone this repo.
2. Open `index.html` in your browser. That is all. No install needed.
3. To run the tests (needs Node.js 18 or newer):
   - `node test/check.js file`
   - `node test/check.js syntax`
   - `node test/contrast.test.js`

## CircleCI: how to read the result

The pipeline runs on every push to `main`. The `check` job has 4 steps. The `build-apk` job starts only if `check` is green.

- **Green (Success):** everything passed.
- **Red (Failed):** open the job and find the first red step. Read the lines under it.
  - Step 1 failed: `index.html` is missing or empty.
  - Step 2 failed: the HTML has an error. The message gives the line number.
  - Step 3 failed: the JavaScript has a typo. The message tells you what.
  - Step 4 failed: a contrast test failed. The line that says `FAIL` shows which one.
  - `build-apk` failed: open the red step and send the last lines to your developer.

No passwords or tokens are stored in this repo.
