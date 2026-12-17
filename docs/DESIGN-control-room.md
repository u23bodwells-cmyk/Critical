# Critical: "Control room" look (design spec)

Dark only. Near-black flat panels, 1px lines, one amber accent, green/red only for right/wrong/alarm, monospace for numbers and labels. No gradients, glows, blur, particles or shimmer. Scope: `index.html` and `critical.html` (src/). The 3D sim, plant and control room are out of scope (`0140-*`, `1200-plant.js`, `plant.js`, `control-room.html`); never target `#page-sim` internals.

## 1. Tokens

Set these on `html.ctl[data-theme]` (specificity 0,2,1, which ties `html.neo[data-theme="dark"]`; the ctl sheet is added last, so it wins).

| Variable | Value | Role |
|---|---|---|
| --bg | #0d0e10 | page |
| --panel | #141619 | panel |
| --soft | #1b1e22 | raised panel, hover |
| --soft2 | #22262b | track, pressed |
| --line | #262a30 | hairline (normal) |
| --line2 (new) | #3a4049 | strong line: focus, selected, hover border |
| --text | #e4e2dc | text |
| --muted | #9c9a93 | secondary |
| --faint | #6a6964 | labels, disabled |
| --accent / --amber / --gold / --glow / --glow2 / --eyebrow | #e8a33d | the single accent |
| --accent-h (new) | #f2b65a | accent hover |
| --accent-bg | #2a2112 | accent wash |
| --accent-text | #f0c27a | accent text on dark |
| --on-accent | #16110a | text on amber fills |
| --good / --good-bg / --good-line / --green | #5cc074 / #11231a / #2d6a3e / #5cc074 | right |
| --bad / --bad-bg / --bad-line / --red / --hot | #ec6a5e / #2a1413 / #7a2e29 / #ec6a5e / #ec6a5e | wrong, alarm |
| --warn / --warn-bg / --warn-line (new) | #d8c06a / #252110 / #5e5320 | caution |
| --teal / --teal-bg / --blue / --coral | #5aa49c / #11211f / #7aa2d6 / #d08a6a | data colours only (charts, unit icons) |
| --shadow / --nsh | none | |
| --np / --nglass / --rtile / --rtile2 | var(--panel) | flatten neo/rpt glass |
| --nedge / --gridc | transparent | |
| --rbg | var(--bg) | |
| --cfc | #e8a33d | |
| --sans / --display | "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif | |
| --mono | "IBM Plex Mono", ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace | |
| --serif | Georgia, "Times New Roman", serif | maths only (unchanged) |
| --ease | cubic-bezier(.2,.8,.2,1) | |
| --spring | var(--ease) | no overshoot |

Element-local variables (`--c, --rc, --bc, --u, --ni, --i, --x, --w, --s, --d, --f, --dl, --lc, --fc`) are left alone.

Radius: 4px (tags, inputs, small buttons), 6px (buttons, options, tiles), 8px (panels, cards, modals). Nothing larger. No pill shapes (999px) except progress-bar ends (2px).

Spacing: 4 / 8 / 12 / 16 / 24 / 32. Panel padding 16px (20px on desktop hero). Grid gap 12px.

Type (Plex Sans): body 16/1.6 weight 400; secondary 14; small 13; h1 hero 28/1.2 weight 600, letter-spacing -.01em (phone 24); h2 18/600; h3 (lesson) 22/600. Labels and eyebrows: mono 11px, weight 500, uppercase, letter-spacing .1em, colour `--faint` (or `--accent` for "Next up"). All numbers (XP, streak, counts like 0/55, %, timers, scores): mono weight 500, `font-variant-numeric: tabular-nums`.

Fonts: vendor `@fontsource/ibm-plex-sans` weights 400, 500, 600 and `@fontsource/ibm-plex-mono` weights 400, 500, latin subset woff2 only, copied to `vendor/fonts/ibm-plex-{sans,mono}-latin-{400,500,600}-normal.woff2` (5 files, about 100 KB). Use `font-display: swap`, so a blocked file falls back to the system stack. Never load Google Fonts in the ctl look.

## 2. Components (all under `html.ctl`)

**Global.** `body{background:var(--bg)}`, `body::before{display:none}`, `::selection{background:#e8a33d40}`. Focus: `outline:2px solid var(--accent);outline-offset:2px`. Transitions are only colour or border, .15s. No transforms on hover.

**Header `.hdr`.** Solid `--bg`, `border-bottom:1px solid var(--line)`, no backdrop-filter, height 52px. Logo: no spin, no drop-shadow. Its circle `fill` becomes transparent with `stroke:var(--accent)`, the ellipses `stroke:var(--muted)`, and the nucleus amber. Brand text is Plex Sans 600 16px.
- Tabs: text 14/500 `--muted`, padding 6px 10px, radius 0. Active tab: `--text` plus a 2px amber bottom bar. Restyle `.ntind` as `background:none;box-shadow:none;border-bottom:2px solid var(--accent);border-radius:0`.
- `.pills`: gap 4px. Every `.pill` (icon button) is 32px tall, minimum 32px wide, padding 0 8px, `background:transparent`, `border:1px solid var(--line)`, radius 6px, icon 16px in `--muted`. Hover: `border-color:var(--line2);color:var(--text)`. Put a 1px divider between the tool group and the readouts with `#streakPill{margin-left:8px}` and a `::before` hairline.
- Readouts `#streakPill`, `#xpPill`: `border:0;background:none`, mono 13px/500 `--text`, icon `--faint`. They read as instrument text, not buttons.
- Live states (`.stpill.live`, `.plpill.run`): transparent background, amber 1px border, amber text.
- Count badges on pills (gift "1", calendar dot): 6px amber square dot or mono 10px amber text, no red circle.
- `.whatif` (1140): ghost pill style with `--muted` text. Remove its gradient and box-shadow.
- At 701–1340px, keep the neo rule that hides `.pl` labels.

**Bottom bar `#neoNav` (phone).** `--bg` background, top 1px `--line`, no blur. Labels mono 10px uppercase `--faint`, active label and icon `--accent`. `.nnind` becomes a 2px amber bar at the top edge (`height:2px!important;top:0;background:var(--accent);border-radius:0;box-shadow:none`).

**Subject and level selectors (`.msb`, `.lvb`, `.gsb`).** Panel `--panel`, 1px `--line`, radius 6px, no inset shadow. Hover: `--line2`. Selected `.on`: `border-color:var(--accent);background:var(--panel);box-shadow:inset 3px 0 0 var(--accent)`, title `--text`. Counts (`.msp`, `.lvb i`) are mono 12px `--faint`. `.msi`: 32px square, radius 4px, 1px `--line`, transparent fill, glyph in mono `--accent`. Locked (`.mslk`): text `--faint`, lock icon `--faint`.

**"New" (`.newb`).** `background:none;border:1px solid var(--accent);color:var(--accent);font:500 10px/1 var(--mono);text-transform:uppercase;letter-spacing:.08em;padding:3px 5px;border-radius:3px`. The text stays "New".

**Cards (`.card`, `.unit`, `.fcard`, `.hero`, `.mvcard`, rpt tiles).** `--panel`, 1px `--line`, radius 8px, no shadow, no ::before or ::after. `.uhead` divider 1px `--line`. `.uicon`: transparent with 1px `--line2` and the glyph in `--accent` (override the inline colour with `background:transparent!important;color:var(--accent)!important`). `.uprog` is a 2px track.

**Hero.** Flat panel, radius 8px, padding 24px. `::before` and `::after` get `display:none`. h1 28px/600. `.nextup` gets `--bg` fill, 1px `--line`, radius 6px, and a 2px amber left rule. `.nk` is the mono amber eyebrow.

**Reactor power ring (`.neocore`).** Keep the canvas. In ctl it draws as an instrument: ticks `--line2`, lit ticks and arc solid amber, no shadowBlur, handle dot amber (not white), pool `#0d0e10` to `#141619`, fuel hexes amber at reduced intensity, no breathing. The centre % is mono 28px/500 `--text`, "POWER" mono 10px `--faint`. `.lbl b` is Plex 600. When `.full`, lit parts turn `--good`.

**Buttons.**
- `.big`, `.xbtn:not(.alt)`, `.stbtn:not(.alt):not(.stop)`, `.cfm .y`: solid `--accent`, `color:var(--on-accent)`, weight 600, radius 6px, padding 11px 18px, no shadow, no ::after. Hover `--accent-h`. Active `filter:brightness(.92)`. Disabled: `--soft2` fill with `--faint` text.
- `.ghost`, `.xbtn.alt`, `.wbtn`, `.skip`, `.cfm button`: transparent, 1px `--line2`, `--text`, radius 6px. Hover: `--soft`.
- `.mt.mgo` (the "Just start" tile): `--panel` with 1px amber border, amber title. No gradient.

**Progress bars (`.lvlbar`, `.pbar`, `.uprog`, `.stbar`, `.bbar`, `.qbar`, `.nrbar`, `.mbar i`, `.memmeter i`, `.mrfill`, `.bar i`).** Track `--soft2`, height 4px (pbar 6px), radius 2px. Fill solid `--accent`, no ::after shimmer.

**Learning path.** `.dot` is 28px with 1px `--line2` and mono 12px text. Done: `background:var(--good-bg);border-color:var(--good-line);color:var(--good)`. Next: amber 1px border, amber text, no pulse, no glow. Connector 1px `--line`.

**Player.** `#player` uses `--bg` with no ::after vignette (`neoHot` and `neoSuper` do nothing visually). `.ptop` gets a bottom 1px `--line`. `.pclose` and `.psnd` are 32px ghost icon buttons. `#pXP` and `.pcombo` are mono `--accent` with no glow. `.pkick` is a mono 11px eyebrow. `.qprompt` 20/600. `.prose .eq`: `--panel`, 1px `--line`, radius 6px.
- `.opt`: `--panel`, 1px `--line2`, radius 6px, padding 14px 16px, left-aligned. Hover: `border-color:var(--muted)`. `.sel`: amber border plus inset 3px left amber bar. `.right`: `--good-bg`, `--good-line` border, `--good` text. `.wrong`: `--bad-bg`, `--bad-line`, `--bad`. No scale and no glow.
- Inputs (`.numin`, `.tyin`, `input`, `select`, `textarea`): `--bg` fill, 1px `--line2`, radius 4px. Numeric inputs in mono. Focus: amber border with no ring. `.neoShake` stays (it is feedback).
- `.pfoot`: `--panel`, top 1px `--line`, no blur. `.ok` gets a top 2px `--good` line with `--good` feedback text. `.no` does the same in `--bad`.
- Callouts: `.callout` gets `--accent-bg` and a 2px amber left rule with `--text` text. `.warnbox` gets `--warn-bg` and a `--warn` left rule. `.qcsen` and `.qckick` follow the same pattern (qckick uses the "New" tag style).
- Done screen and level-up `.mcard`: flat panel, `.dicon` and `.memb` with no glow or ::before halo, numbers in mono.

**Toasts `.toast`.** `--soft`, 1px `--line2`, radius 6px, left 2px amber rule, no blur or shadow. **Modals** `.modal`, `.mcard`, `.cfm>div`: `--panel`, 1px `--line2`, radius 8px, `box-shadow:0 0 0 1px #000` only. Backdrop `rgba(0,0,0,.7)` with no blur.

**Emoji used as icons.** The 💡 in `.msi` is swapped by JS for a 16px stroke bulb SVG. Header-pill emoji (🎁 and the like) are swapped for 16px stroke SVGs in `currentColor`. Emoji inside sentences and lesson text stay.

## 3. Removal list (ctl overrides)

- `html.neo body` and `html.rpt body` radial gradients: replace with `background:var(--bg)`. `body::before` grid: `display:none`.
- `#neoBg` canvas: not created in ctl (JS), plus `#neoBg{display:none}`.
- backdrop-filter on `.hdr`, `#neoNav`, `.pfoot`, `.toast`, `.modal`, `#player`: `-webkit-backdrop-filter:none;backdrop-filter:none`.
- Gradients and glows on `.big`, `.big::after`, `.hero::before`, `.hero::after`, `.ntind`, `:is(.msb,.lvb,.gsb).on`, `.lnode.done .dot`, `.path li::after`, `.pcombo.super`, `#player::after`, `.mcard.neoLv .memb::before`, `.whatif`, `.mt.mgo`, and every bar fill and its `::after`: set `background-image:none;box-shadow:none`, hide the pseudo-elements.
- Animations: `.brand .logo` (neoSpin), `.hero::before` (neoSweep), `.lnode.next .dot` (neoPulse), bar shimmer: `animation:none`.
- Feature sheets with gradients (`1140`, `1150`, `1170`, `1250`, `1260`, `1370`, `1400`, `1420`, `0270`): only chrome selectors (buttons, cards, banners) are overridden. Lab and diagram canvases and SVGs are left alone. Case files (`1530`–`1596`) keep their own look in this pass.

## 4. Implementation

**Classes.** Look values in `critical_look` are: absent → **ctl** (`neo ctl`, data-theme=dark), `report` → `neo rpt` (the old default, kept), `legacy` → `neo`, `classic` → none. Existing users with no value move to ctl.

### Chunk A: tokens, shell, header, learn page, look switch
Files: `src/shell/head.html` (line 16 inline script only), `src/app/1130-new-look.js`, new `src/app/1610-control-room-look.js`, `src/manifest.json`, `vendor/fonts/*` (5 woff2), `sw.js`.
1. Head line 16: `classic` → return. `legacy` → `neo`. `report` → `neo rpt` plus Google fonts as now. Otherwise add `neo ctl`, set `data-theme="dark"`, and set meta theme-color `#0d0e10`. Do not inject neoFonts for ctl.
2. `1130`: `look()` returns `classic|legacy|report|ctl`. `apply()` toggles `rpt` only for `report` and `ctl` only for `ctl`, stores `report`/`legacy`/`classic`, and removes the key for ctl. Settings options: "Control room (new)" value `ctl`, "Report card" `report`, "Legacy: the previous look" `legacy`, "Classic" `classic`. `fonts()` returns early in ctl. `bgInit()` and `bgRun()` return early/false in ctl. `burst()` and `confettiNeo()` return early in ctl. In `coreDraw`, when ctl: glow2 = glow, shadowBlur 0, handle amber, ctl pool colours, breathe 1. The theme-color hook uses `#0d0e10`. The `critical_rpt_seen` toast fires only for `report`. One ctl toast goes out once (`critical_ctl_seen`), worded with existing toast wording patterns.
3. `1610` (marker `/* ===== Control-room look: tokens, header, learn page ===== */`) appends `<style id="ctlLook">` to `<head>` with tokens, global, header, nav, learn-page, card, button, bar and removal rules. Force dark: wrap `isDark` (`var _isD=isDark;isDark=function(){return R.classList.contains('ctl')||_isD()}`) and `applyTheme` (call the previous one, then re-set `data-theme="dark"` if ctl). Hide `#themeBtn` and the `#themeSel` row in ctl with CSS. Swap emoji icons (`.msi`, header pills) after `renderLearn` and `updHeader` by wrapping both.
4. Manifest: add `1610` and `1611` (marker `/* ===== Control-room look 2: player, quiz, toasts, modals ===== */`) just before `9990-startup.js`. Add the font files to `sw.js` `F` and bump `C` to `critical-net4`. Add `@font-face` rules in `1610`, plus the same rules in a `<style>` in head.html so first paint has them.

### Chunk B: player, quiz, feedback, overlays
File: new `src/app/1611-control-room-player.js` only. It must start with the exact marker line above. It appends `<style id="ctlLook2">` covering player, `.opt`, inputs, `.pfoot`, prose and callouts, done screen, `.mcard`, `.modal`, `.cfm`, toasts, `.xbtn`, `.stbtn`, `.mvcard`, `.mt`, rewards and motivation chrome. Uses tokens only. Where a lazily injected sheet wins, use `html.ctl.ctl` specificity.

### Chunk C: main menu
File: `index.html` only. Add a head script: if `critical_look` is not `classic`, `legacy` or `report`, add class `ctl` and `data-theme="dark"`. Add a `<style>` after the existing ones with the same tokens on `html.ctl` and `@font-face` pointing at `vendor/fonts/` (provided by chunk A).
- `.app`: `--panel`, 1px `--line`, radius 8px, no shadow, no lift. Hover and focus: `--line2` border with an amber focus outline. Every per-app hover colour becomes `--line2`.
- `.ic`: 40px, transparent, 1px `--line2`, radius 6px, with `svg [stroke]{stroke:var(--accent)}` and `[fill="#fff"]{fill:var(--accent)}`. All the per-app gradient `.ic` backgrounds go to `background:none`.
- `.tag`: the "New" tag style, mono amber outline.
- `.stats` chips: mono 12px `--muted`, 1px `--line`, radius 4px, transparent.
- `.go span.arrow`: 28px square, radius 6px, 1px `--line2`, arrow `--accent`. Hover fills amber with `--on-accent`.
- Logo as in the header. `h1` 28/600 Plex, `.ask` becomes a mono 11px uppercase `--faint` label.

**Checks.** Run `python3 tools/build.py` and `node tests/run.js`. Check iPhone Safari (bottom bar, safe areas), the Chromebook with Google Fonts blocked, and switching to Report, Legacy and Classic and back.
