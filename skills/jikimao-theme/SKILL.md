---
name: jikimao-theme
description: >-
  Install, update, or customize the Jikimao (极其猫 / Gemini Cat) Antigravity
  theme plugin and interactive composer pet sidecar. Use when the user asks to
  install jikimao-theme, tweak its Dark/Light palettes or animated chat
  backgrounds, add or edit pet expressions/dialog lines, or uninstall the
  plugin.
---

# 极其猫 · Gemini Cat Theme (`jikimao-theme`)

This skill helps install, verify, and customize the standalone Antigravity
plugin `jikimao-theme`, which bundles:

- Paired Dark (`紫夜星穹`) and Light (`奶紫晨星`) UI themes under `themes/`
- Custom Home wallpapers and CSS-animated Chat wallpapers under `assets/`
- A standalone interactive composer pet sidecar (`sidecars/jikimao_pet/`) with
  6 expressions, responsive 1080p/2K/4K anchoring, click interactions, and AI
  thinking-state animation

## Installation Procedure

Install the plugin side-by-side in the global Antigravity plugins directory
without modifying Antigravity binaries or any other installed plugin:

- **Windows (PowerShell):**
  ```powershell
  git clone https://github.com/xxx794665/jikimao-theme.git "$env:USERPROFILE\.gemini\config\plugins\jikimao-theme"
  ```
- **macOS / Linux:**
  ```bash
  git clone https://github.com/xxx794665/jikimao-theme.git "$HOME/.gemini/config/plugins/jikimao-theme"
  ```

If the target directory already exists, run `git -C <dir> pull --ff-only` (after
checking for local edits) instead of overwriting silently.

## Post-Install Verification & Activation

1. Verify `plugin.json`, `themes/jikimao-dark.json`, `themes/jikimao-light.json`,
   and `sidecars/jikimao_pet/sidecar.json` parse cleanly as JSON and run
   `node --check sidecars/jikimao_pet/main.mjs`.
2. Direct the user to open `[极其猫 · Gemini Cat Theme](customization://jikimao-theme)`:
   - Click **Apply** on the Dark or Light `极其猫` card under **Themes**.
   - Enable/start the **极其猫互动挂件** (`jikimao_pet`) sidecar (or restart
     Antigravity once if the new sidecar entry has not yet appeared in the UI).
3. Remind the user that themes can also be switched anytime under
   **Settings > Appearance > Preset**.

## Customization Notes

- **Colors & Wallpapers:** edit `themes/jikimao-dark.json` /
  `themes/jikimao-light.json` and SVG/JPG files in `assets/` (keep `.svg` <= 512
  KiB and rasters <= 4 MiB).
- **Pet Lines & Expressions:** edit `EXPRESSIONS` in
  `sidecars/jikimao_pet/main.mjs` and base64 WebP entries in
  `sidecars/jikimao_pet/sprites.json`, then bump `PET_VERSION` in `main.mjs` so
  running windows hot-swap cleanly.
- **Uninstall:** remove `~/.gemini/config/plugins/jikimao-theme` (or uninstall
  from `[极其猫 · Gemini Cat Theme](customization://jikimao-theme)`). Stopping the
  sidecar automatically cleans up its injected DOM node and `<style>` tag.
