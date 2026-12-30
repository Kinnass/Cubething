# CubeTime

A speedcubing timer for Android and the web: sessions, stats, custom averages,
multiphase splits, comp sim, inspection, PLL/OLL/last-layer training scrambles,
a cross solver, a metronome, csTimer import/export and custom backgrounds.

## How the APK gets built

Every time you upload or change files in this repository, GitHub builds the app
for you (the **Actions** tab shows it running, about 3–5 minutes).
When it finishes, the APK appears under **Releases** on the right of the repo page.

Download link that always points to the newest build:

    https://github.com/Kinnass/Cubething/releases/latest/download/CubeTime.apk

## Installing on your phone

1. Open the link above (or the Releases page) on your phone and download `CubeTime.apk`.
2. Tap the downloaded file. If Android asks, allow your browser to "install unknown apps".
3. From now on the app checks for new builds when it opens (Settings → About → Updates)
   and asks you to tap Install. Updates install over the old version and keep your times, because every build
   is signed with the same key (`app/cubeline.keystore`).

## Folders

- `web/` – the app itself (HTML, JS, fonts). The same files run as the web version.
- `tools/` – `make-icons.py` builds all icons from `tools/logo/`, `gen-algs.js` and `gen-more.js` (FTO, Square-1, Clock; needs `--max-old-space-size=9000`, takes ~25 min) find algs by computer search, `verify-algs.js` checks every alg in a cube simulator (run with node).
- `app/` – the small Android wrapper that shows `web/` full screen.
- `.github/workflows/build.yml` – tells GitHub how to build the APK.
