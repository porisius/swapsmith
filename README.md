# Swapsmith

Gear sets, job files and macros for Final Fantasy XI: GearSwap, Mote-Libs and LuAshitacast. Swapsmith ranks gear for
each set, writes the job files, and with the desktop app saves them straight
into your Windower or Ashita folder.

- **Desktop app:** download the installer for Windows or Linux from [Releases](../../releases). It uses the web engine
  already on your system (WebView2 on Windows, WebKitGTK on Linux), so it's small.
- **Web version:** the same page, in your browser, on this repo's GitHub Pages site. It can't save into your game folders.

## What's here

- `web/` is the Swapsmith page: `index.html`, `app.js`, the 3D character preview (`xiview.js`) and the data files
  (`*.json`). `desktop-bridge.js` connects the page to the Rust side in the desktop app, and does nothing in a browser.
- `src-tauri/src/main.rs` has the commands the page can call: folders, list, read, write, show, retire and save as.
  They only work inside the game folders you pick.
- `src-tauri/src/folders.rs` covers where the game folders are, the Wine/Proton/Lutris/Bottles guesses on Linux,
  upper/lower case matching, backups and Windows line endings.
- `tests/smoke.mjs` is the automatic test (see below).

## What you need

- Rust, through rustup
- Tauri's command-line tool: `cargo install tauri-cli --version "^2" --locked`
- **Windows:** the Microsoft C++ Build Tools ("Desktop development with C++"). WebView2 is already part of Windows 10 and 11.
- **Linux:** the WebKitGTK 4.1 developer packages:
  - Debian/Ubuntu/Mint:
    `sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev`
  - Fedora:
    `sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel libxdo-devel`
    plus `sudo dnf group install c-development`
  - Arch:
    `sudo pacman -S --needed webkit2gtk-4.1 base-devel curl wget file openssl appmenu-gtk-module libappindicator-gtk3 librsvg xdotool`

## Build

```
cd src-tauri
cargo tauri build
```

- The program itself is `src-tauri/target/release/swapsmith`, or `swapsmith.exe` on Windows. You can run it straight from there.
- Installers go in `src-tauri/target/release/bundle/`:
  - Linux: `deb`, `rpm` and `appimage`
  - Windows: `nsis` (setup .exe) and `msi`
- To build just one kind, use for example `cargo tauri build --bundles deb` or `cargo tauri build --bundles nsis`.
  The AppImage and MSI steps download extra tools the first time.
- To try it without building installers, use `cargo tauri dev`, which opens a debug build.

## Things to know

- **Your work doesn't carry over automatically.** The Electron app and the browser each keep their own storage.
  To move your work: in the old one, click "Download all" (next to Your files). Then in this one,
  use "Open .lua file" and pick "Swapsmith backup.json" from inside that zip.
- **Settings:** your game folder settings are in `folders.json`, in the app's config folder:
  - Windows: `%APPDATA%\app.swapsmith.desktop`
  - Linux: `~/.config/app.swapsmith.desktop`
- **Blank or flickering window on Linux** (some NVIDIA setups): start it with `WEBKIT_DISABLE_DMABUF_RENDERER=1 swapsmith`.
- **Zoom:** Ctrl + and Ctrl - zoom, like a browser.

## New gear after a game update

Square Enix patches FFXI about once a month, and some patches add gear. `web/new_gear.json` lists each update's new
items, and the app shows a "New gear" card until you click "Got it".

1. **Find the new items** (patch day or the day after): compare the new release's item names with the previous
   release's in Mogsafe's `item_names` table, and add any new equipment to `web/new_gear.json` as `"pending"`.
   LandSandBoat's update PR usually has their slots and jobs the same day (`sql/item_equipment.sql`; Swapsmith's job
   bits are LandSandBoat's shifted left by one).
2. **Add them once Windower has them** (usually a few days later, when Windower updates `res/items.lua` and
   `res/item_descriptions.lua`):
   ```
   node scripts/update-gear.mjs "<your Windower4 folder>"
   ```
   The folder is the one with `Windower.exe` and `res/` in it, such as `C:\Program Files (x86)\Windower4` on Windows or
   the Windower4 folder inside your Wine prefix on Linux.
   It adds each pending item to `items.json` and `descs.json`, reads its stats from the description, marks it
   `"added"` and bumps `APPV`. Lines it couldn't turn into stats (set bonuses, latent effects, effects written in
   words) are printed and kept under `"review"` in `new_gear.json`. Use `--dry-run` to see what it would do.

The description-to-stats table is `scripts/stat-labels.json`, learned from the items already in `items.json`. It
rebuilds 91% of the existing items' stats exactly, including all 20 pieces of the August 2026 armor.

## Automatic checks and builds (GitHub Actions)

Every push and pull request runs `.github/workflows/ci.yml`:

1. **Check:** the JavaScript parses, the formatting is tidy (Prettier and rustfmt), the version numbers in
   `Cargo.toml` and `tauri.conf.json` match, and the smoke test passes.
2. **Build:** the desktop app for Windows (setup .exe and .msi) and Linux (.deb, .rpm and AppImage). The installers are
   attached to each run, under Artifacts on the run's page.
3. **Release:** pushing a version tag makes a draft release with the installers attached. To release:
   - set the same new version in `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json` (say 1.0.1), commit and push;
   - `git tag v1.0.1` then `git push origin v1.0.1`;
   - when the build finishes, open the draft under Releases, check it and publish it.

The installers aren't code-signed, so Windows SmartScreen will warn the first time ("More info", then "Run anyway").

`.github/workflows/pages.yml` publishes the web version to GitHub Pages on every push to `main` that changes `web/`.
One-time setup: in the repo's Settings > Pages, set Source to "GitHub Actions".

### The smoke test

`tests/smoke.mjs` loads the page in a real browser, then for each file format (Mote-Libs, GearSwap, LuAshitacast) and ten
jobs turns every Job setup feature on, writes the job file and checks that the Lua parses. It also checks that every data
file is valid JSON and that every view opens without an error. To run it yourself (needs Node.js):

```
npm install
npx playwright install chromium
npm test
```

## Keeping the code tidy

CI checks the formatting, so run this before you commit:

```
npm run format
```

- **JavaScript and HTML:** Prettier, using `.prettierrc.json` (120-character lines, single quotes).
- **Rust:** rustfmt (`cargo fmt`), which comes with rustup.
- **Data files (`web/*.json`):** laid out one entry per line by Swapsmith's own formatter, so they stay readable without
  getting much bigger. Prettier would lay them out differently (and make `items.json` much bigger), so both
  `.prettierignore` files skip them.
- **Ranking weights:** `web/weights.json` holds every number Swapsmith ranks gear with, and each one has a note on why.
  Food is ranked with `web/consumable_weights.json`. Change a number, restart, and the ranking follows.

## Credits and license

Swapsmith is free software under the GNU General Public License, version 3 or later (see `LICENSE`).

- Item, spell and ability data is built from [LandSandBoat](https://github.com/LandSandBoat/server) (GPL-3.0) and
  Windower's [Resources](https://github.com/Windower/Resources).
- The character preview's skeleton and face file paths come from
  [Vanalytics](https://github.com/Soverance/Vanalytics) (MIT License, (c) 2026 Soverance Studios), which credits
  AltanaView and LandSandBoat. Its gear and weapon layouts were worked out from the game's own file index, with help from
  [xi-model-viewer](https://github.com/vekien/xi-model-viewer)'s lists.
- The preview reads the models from your own FINAL FANTASY XI install. No game files are included here.

FINAL FANTASY is a registered trademark of Square Enix Holdings Co., Ltd. Swapsmith is a fan project and isn't affiliated
with Square Enix.
