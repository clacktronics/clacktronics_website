# Clacktronics website — ClackOS

A retro desktop-style website. The interface lives in `index.html` and
`assets/`; Markdown content lives under `content/` in folders that mirror the
menu bar:

```
index.html                  ← page shell (menu bar, desktop, taskbar)
assets/
  css/clackos.css           ← desktop styling (the "template")
  css/content.css           ← styles for everything rendered from markdown
  css/fonts.css             ← @font-face rules for the self-hosted typefaces (generated)
  backgrounds/              ← bitmap desktop tiles (PNG/JPEG/GIF/WebP/BMP)
  themes/                   ← one editable colour theme per CSS file
    clackos.css             ← default palette
    midnight.css            ← example dark palette
  js/clackos.js             ← window manager and menu builder
  js/markdown.js            ← the markdown renderer (desktop + editor preview)
  js/model-scene.js         ← three.js viewer core (app + inline @[model])
  js/clack-fx.js            ← the image filters, shared by ClackPaint and Video Lab
  js/app-state.js           ← opt-in state persistence for application pages
  js/events.js              ← shared events reader (Calendar app + menu-bar pull-down)
  js/midi-bytes.js          ← shared MIDI message parser
content/
  site.json                 ← menu order + which windows open at boot
  file/                     ← FILE menu
    menu.json               ← items in this menu, in order
    home.md                 ← the landing window
    blog.md                 ← the blog, page 1 (generated, see below)
    blog-page-N.md          ← the blog, pages 2+ (generated)
    blog-list.md            ← index of every post (generated)
    blog/                   ← one post per file: YYYY-MM-DD-slug.md
    misc.md                 ← the Misc section index
    misc/                   ← tutorials and odds and ends, one per file
  edit/                     ← EDIT menu (actions only)
    menu.json
  view/                     ← VIEW menu (actions only)
    menu.json
  desktop/                  ← DESKTOP menu
    menu.json
  applications/             ← APPLICATIONS menu
    menu.json
    appearance.html         ← background + theme chooser
    paint.html              ← ClackPaint app
    recorder.html           ← Sound Recorder app
    scope.html              ← ClackScope oscilloscope app
    calendar.html           ← Calendar app
    calendar/events.csv     ← the upcoming events it shows
    calendar/luma.json      ← mirror of the Luma events (generated)
    paint-dither.js         ← the dither algorithms (ClackPaint + Video Lab)
    paint-matte.js          ← background matting (ClackPaint + Video Lab)
    paint-retouch.js        ← the retouching maths (ClackPaint + Video Lab)
    video/                  ← browser-only Video Lab app + FFmpeg core
    audiogen/               ← local music and speech generation app
    audiogen/mrt2/          ← Magenta RealTime 2 engine (ONNX Runtime, not Transformers.js)
    about.md
```

Apps are standalone HTML pages that ClackOS also opens in desktop windows.
They use iframes by default; trusted utilities marked `"integrated": true` in
`menu.json` use an isolated shadow root. Shared app styles live in
`assets/css/app.css`. ClackOS adds **File → Open app in new tab** unless an app
is marked `"plain": false`, which identifies desktop-only utilities.

Standalone apps show a **ClackOS** link back to the desktop through
`assets/js/app-home.js` and `app-bar.js`, and a **Theme** menu listing the
palettes in `content/site.json`. **Open app in new tab** adds `?theme=` with the
desktop's live theme, so the tab opens in the same palette; without it the page
uses the desktop's saved theme in that browser, then the site default. Picking
a theme from the menu changes that tab only (it rewrites `?theme=` so a reload
keeps it) and never the desktop's own setting. Same-origin iframes inside the
app (CircuitJS and the other vendored wrappers) are themed with it, as they
are on the desktop. App menus wrap and clamp dropdowns on
narrow screens. Video Lab and ClackMosh keep private menu styles, so update
their CSS when changing this behavior.

There is **no build step**. The browser loads JSON and Markdown at runtime, so
content changes need only a refresh. The site works on GitHub Pages or any
static host.

## Colour themes

Themes are CSS files in `assets/themes/` that set shared colour variables for
the desktop, Markdown windows, and same-origin apps. Configure the active theme
and available choices in `content/site.json`:

```json
"theme": "clackos.css",
"themes": ["clackos.css", "midnight.css"]
```

**Applications → Theme Editor…** previews changes live, opens or saves local
CSS, applies optional media filters, and can commit a theme to GitHub. A commit
writes under `assets/themes/`, registers the file in `content/site.json`, and
can make it active. The fine-grained token stays in memory. Filenames may use
letters, numbers, dots, underscores, and hyphens, and must end in `.css`.

### Status, scrim and series roles

Themes set `--danger`, `--warning`, `--ok`, and `--info`. Overlay scrims and
the six chart-series colours are derived automatically. Hardware colour codes,
artwork swatches, selection outlines, and specialised drawing surfaces remain
fixed because their colours carry meaning rather than decoration.

### Syntax highlighting

`assets/js/highlight.js` highlights fenced Python, C/C++ and Arduino,
JavaScript/TypeScript, HTML/XML, CSS, JSON, shell, OpenSCAD, and Markdown.

The fence tag picks the language, using the usual aliases (`py`, `c++`, `js`,
`sh`, `scad`, …):

    ```python
    def blink(pin, ms=250):
        ...
    ```

Untagged fences are detected automatically; use `text`, `output`, `log`, or
`csv` to disable highlighting. `assets/css/code.css` derives token colours from
the active theme with OKLCH, with fallbacks for older browsers. The same styles
cover CodeMirror editors, consoles, the Markdown preview, and the plain mirror.
Without JavaScript, code remains readable monospace text.

## Adding or editing content

### A new window

1. Drop a markdown file into the folder of the menu it belongs to, e.g.
   `content/file/projects.md`.
2. Add an entry to that folder's `menu.json`:

   ```json
   { "type": "window", "md": "projects.md", "label": "Projects" }
   ```

Each markdown file starts with frontmatter describing its window:

```markdown
---
title: Projects            ← titlebar / taskbar text
style: plain               ← "plain" or "page" (rich landing-page look)
tagline: Optional line     ← rendered under the h1 with a rule
description: One sentence  ← optional; search-result snippet for the mirror
robots: noindex            ← optional; keep this page out of search results
up: file/euroclack.md      ← optional; overrides the link back up ("none" for
                             a page that is already the top)
width: 480                 ← optional; px or % (default: 80% of the desktop)
height: 60%
---
```

Every page except home gets an automatic `↑ <parent>` link based on its path;
`up:` overrides it. A `window:` link replaces the current window, while menu
items open or raise a separate one.

Windows fit small screens while remembering their requested size for larger
ones. Open, close, minimise, restore, and maximise use retro transitions that
are disabled by `prefers-reduced-motion` and on unsupported browsers.
Closing dissolves the window in 2 px blocks through a CSS mask of noise.
The mask's frames are made once, while the desktop is idle after boot, and
kept decoded (through CSS too, by a one-pixel, all but transparent primer
element, which is what Firefox needs), so a close only swaps between images
the browser already holds. Encoding a frame per step was too slow on large windows, and Firefox
dropped the window entirely whenever a fresh frame had not decoded in time.

### Blog posts

Posts live in `content/file/blog/` as `YYYY-MM-DD-slug.md` files with the
same frontmatter as any window (use `tagline:` for the displayed date).
Legacy post images use site-relative paths under `assets/old_assets/`. New
media goes to `assets/uploads/` through the upload endpoint.

To add a post: drop the file in `content/file/blog/`, then regenerate the
blog windows:

```sh
python3 scripts/build_blog_index.py
```

This regenerates:

* `blog.md` and `blog-page-N.md`: five full posts per page, newest first;
* `blog-list.md`: every post grouped by year, plus a link that starts a dated
  post template in the Markdown Editor.

`POSTS_PER_PAGE` controls pagination. `.github/workflows/blog-index.yml` runs
the same rebuild after posts are pushed.

### Dead links and Wayback mirrors

`scripts/wayback_dead_links.py` checks outbound Markdown links and replaces
confirmed dead URLs with marked archive.org snapshots:

```markdown
[Vintage Synth Explorer](http://www.vintagesynth.com/misc/octavecat.php)
[Vintage Synth Explorer](https://web.archive.org/web/20110123182157/http://www.vintagesynth.com/misc/octavecat.php) (wayback mirror)
```

Blog links use the snapshot nearest the post date; other pages use the newest.
Only `404`, `410`, confirmed DNS failure, or connection refusal count as dead.
Ambiguous failures are left alone, and network-wide failures abort the run.

```sh
python3 scripts/wayback_dead_links.py --dry-run       # report, change nothing
python3 scripts/wayback_dead_links.py                 # rewrite in place
python3 scripts/wayback_dead_links.py --report out.md content/file/blog
```

Generated blog pages are skipped and rebuilt from their posts. Results are
cached for a week in `.link-check-cache.json`. Archive links and previously
marked links are ignored. Images require `--include-images`; site links require
`--include-site` and are best checked with `--dry-run` first.

`.github/workflows/dead-links.yml` runs monthly or on demand and opens a pull
request with its report. Enable **Settings → Actions → General → Allow GitHub
Actions to create and approve pull requests**. Reference links, autolinks, and
soft failures such as “video unavailable” still need manual review.

### The events calendar

Upcoming events live in `content/applications/calendar/events.csv`, which
`assets/js/events.js` supplies to the Calendar app and date menu. The file uses
RFC 4180 CSV; quote multiline notes and double embedded `"` characters.

```csv
title,date,end,location,map,notes
Workshop night,2026-07-29 19:00,2026-07-29 22:00,"The Shed, Clacton-on-Sea",,"Bring a **soldering iron**.

- Solder practice boards
- Panel drilling"
Open studio,2026-08-14,2026-08-16,"Colchester Arts Centre",https://maps.app.goo.gl/example,Three days of open studio.
```

| Column | |
| --- | --- |
| `title` | required |
| `date` | required — `YYYY-MM-DD`, or `YYYY-MM-DD HH:MM` for a start time |
| `end` | optional — a later date for a multi-day event, a full stamp, or just `HH:MM` for an end time on the same day |
| `location` | optional free text, shown on the event |
| `map` | optional `http(s)` link; when empty the app builds a Google Maps search from `location` |
| `notes` | optional markdown |

A line of its own reading `@[instagram](https://www.instagram.com/reel/CODE/)`
in `notes` shows that post or reel in Instagram's embedded player. Only post
addresses (`/p/`, `/reel/`, `/tv/`) embed; any other instagram.com link is shown
as a plain "Watch on Instagram" link. Prefer the post address to a `/share/`
link from the app, which can identify the account that shared it.

Columns are matched by name and may appear in any order. Invalid dates are
skipped. The Calendar app sorts rows, edits events, opens or saves local CSV,
and commits to GitHub with an in-memory fine-grained token.

#### Events hosted on Luma

Luma events configured in `content/site.json` appear beside CSV events as
read-only entries and link to Luma. `scripts/fetch_luma_events.py` writes the
mirror to `content/applications/calendar/luma.json` because Luma cannot be read
directly from the browser. `.github/workflows/luma-events.yml` refreshes it
hourly on `main`, commits only real changes, and triggers deployment. Run the
workflow manually to refresh immediately.

```json
"luma": {
  "username": "clacktronics",
  "userApiId": "usr-...",
  "pastMonths": 24
}
```

`username` identifies the profile. `userApiId` is optional and discovered when
omitted. `pastMonths` controls retained history. Only public events are copied,
with wall-clock times in each event's timezone. To run it locally:

```sh
python3 scripts/fetch_luma_events.py            # or --dry-run to just look
```

A CSV row with the same date and title overrides its Luma counterpart.

### Markdown that the renderer understands

- `# Heading` — window heading (in `page` style, followed by the tagline and rule)
- `## Text` — small green eyebrow label (e.g. `## // What we make`). Both
  heading forms take their own line and nothing else: a line written directly
  underneath, with no blank line between, is the next block.
- `**bold**`, `*italic*`
- `` `text` `` — green keyword highlight (used for `$`, part numbers, hex colours)
- `1. item` — numbered feature list, rendered as the bordered `01/02/03` box
- `![alt](src)` — image (linked images `[![](thumb)](full)` work too). An image
  whose file holds more than the page is showing gets a link to the full-size
  file, opening in a new browser window — see
  [Images bigger than the page shows](#images-bigger-than-the-page-shows)
- `@[youtube](https://youtu.be/VIDEO_ID "Optional title")` — responsive inline
  YouTube player (regular, Shorts, embed, and `youtu.be` URLs are accepted)
- `@[video](content/media/demo.mp4 "Optional title")` — inline video file. By
  default it behaves like an animated GIF: looping, muted, playing on its own,
  with no controls. Options in `{}` after it change that:

  | Option | Effect |
  | --- | --- |
  | `noloop` | play through once instead of repeating |
  | `controls` | show the player controls |
  | `autoplay` / `noautoplay` | start on its own, or wait to be started — the default follows looping |
  | `muted` | mute a clip that is not playing on its own (an autoplaying clip is always muted, because that is the only autoplay a browser allows) |

  So `@[video](clips/demo.webm){noloop controls}` is an ordinary video player,
  and `@[video](clips/demo.webm)` is a silent looping animation. The editor's
  **Insert → Inline video file…** offers these as tick boxes and shows the line
  it will write.
- `@[kicanvas](content/applications/kicad/example.kicad_sch "Optional caption")`
  — interactive inline KiCad schematic, board, or worksheet viewer. Site-relative
  and HTTP(S) sources ending in `.kicad_sch`, `.kicad_pcb`, or `.kicad_wks` are
  accepted; remote sources must allow cross-origin requests.
- `@[model](content/applications/models/part.stl "Optional caption")` — an
  inline 3D model, rendered by the same three.js core as the 3D Model Viewer
  application (`assets/js/model-scene.js`). `.stl`, `.step`/`.stp`, `.obj`,
  `.3mf` and `.glb` sources are accepted. It is deliberately borderless and transparent so
  it reads as part of the prose; options in `{}` after it change any of the
  viewer's settings:

  | Option | Default | Effect |
  | --- | --- | --- |
  | `height=320` | `320` | Viewport height in pixels (80–900) |
  | `width=60` | full width | Width as a percentage (10–100) |
  | `left` / `right` | — | Float beside the text (width defaults to 42%) |
  | `caption` | off | Show the title under the model |
  | `border` | off | Draw the bordered panel the other embeds use |
  | `colour=#c98a3a` | theme accent | Model colour (`color=` also works). Parts that name their own colour — STEP faces, GLB materials and textures — keep it |
  | `background=#f3ecd1` | `none` | Backdrop; `none` lets the page show through |
  | `grid` / `nogrid` | `nogrid` | Ground grid; `grid=#276b47` turns it on in that colour |
  | `shadows` / `noshadows` | `shadows` | Shadow casting |
  | `lighting=studio` | `studio` | `studio`, `soft`, `dramatic`, `flat`, `unlit` |
  | `brightness=100` | `100` | Light intensity percentage (20–400) |
  | `key=` `fill=` `sky=` `ground=` | theme | Individual light colours |
  | `wireframe` | off | Render as wireframe |
  | `animation=hover` | `turntable` | Idle animation: `none`, `turntable`, `swing`, `jump`, `hover`, `tumble`, `rock` |
  | `material=clay` | `authored` | One finish over the whole model: `authored`, `colour`, `clay`, `chrome`, `normals` |
  | `spin` / `nospin` | `spin` | The short way to ask for the turntable, or for nothing |
  | `speed=0.9` | `0.9` | Animation speed (−8–8; negative reverses). A GLB's own animation plays at its authored speed at `0.9` |
  | `zoom=1` | `1` | Framing multiplier; above 1 fills more of the frame |
  | `static` / `interactive` | drag to orbit | `static` disables input entirely; `interactive` (`controls=full`) adds wheel zoom and panning |
  | `axes=xzy` | per format | Which source axis becomes world X, Y, Z. STL, STEP and 3MF default to `xzy` (Z up, as CAD draws it); OBJ and GLB default to `xyz` |

  Dragging orbits the model by default, while the wheel and one-finger touch
  stay with the page so scrolling past an embed still works. An unknown or
  out-of-range option leaves the line as ordinary text, the same as the other
  directives. Models load only once they are near the viewport, and a reader
  without scripting gets a link to the model file.
- Raw HTML blocks are rendered when a block starts with an HTML tag. Safe
  structural HTML is allowed; scripts, forms, styles, event handlers, SVG, and
  arbitrary iframes are removed. Use the YouTube directive for video.
- Headings automatically become anchor points: `# My Heading` gets
  `id="my-heading"`, so `[jump there](#my-heading)` scrolls within the window.
  Raw HTML can also define an explicit anchor such as `<a id="details"></a>`.
- ` ``` ` fenced code blocks, syntax coloured — see
  [Syntax highlighting](#syntax-highlighting)
- `> quote` — blockquote
- `[label](window:file/euroclack.md)` — link to another window (followed in
  place; see above)
- `[label](app:applications/video/index.html?src=content%2Fmedia%2Fdemo.mp4)`
  — link that launches a registered application with startup options
- `[label](app:applications/pdf-reader/index.html?file=content%2Ffiles%2Fmanual.pdf)`
  — opens a site-relative or CORS-enabled remote PDF in the PDF Reader
- `[label](action:tidy)` — link that runs a desktop action
- `[label](https://…)` — opens an HTTP(S) page in the Web Browser, or a
  `.pdf` URL in PDF Reader
- A paragraph containing **only** links becomes the button row (first button solid, rest ghost)
- `---` — horizontal rule; a `---` before the final paragraph turns that
  paragraph into the window footer (one `<span>` per line)
- Single line breaks inside a paragraph are kept as `<br>`

### Images bigger than the page shows

`assets/js/image-zoom.js` links a raster image to its full-size file when it is
at least 1.5 times and 64 pixels wider than its rendered size. It updates when
the layout changes and runs in the desktop, Markdown preview, and plain mirror.
Already linked images, raw-HTML images, and SVGs are left alone.

### The right-hand end of the menu bar

Two shell controls sit to the right of the menus:

- **Date:** opens with the next eight CSV and Luma events and a link to the
  Calendar. The pull-down is shown at startup and refreshes each time it opens.
- **Clock:** uses a wall-clock-aligned CSS animation for its blinking colon and
  respects `prefers-reduced-motion`.

Menus are inserted before `#menubar-right`, so they always fill the bar from
the left however many there are.

### The taskbar on small screens

The taskbar contains window buttons, a **Plain HTML** link, browser CPU/RAM
telemetry, and the deployed commit. Below 640px, telemetry and the build stamp
are hidden so window buttons remain usable; the mirror link stays visible.

### Menu items (`menu.json`)

```json
{ "type": "window", "md": "home.md", "label": "Clacktronics", "shortcut": "⌘O" }
{ "type": "action", "action": "close-front", "label": "Close front window" }
{ "type": "action", "label": "Undo", "disabled": true }
{ "type": "sep" }
{ "type": "wallpapers" }
{ "type": "submenu", "label": "Games", "items": [ … ] }
```

```json
{ "type": "app", "page": "paint.html", "label": "ClackPaint…", "title": "ClackPaint",
  "width": 820, "height": 620, "multi": true }
```

Built-in actions are `close-front`, `tidy`, `toggle-taskbar`, `copy`, `restart`,
`reset`, `copy-desktop-link`, and `forget-desktop`. Submenus nest items one level
deep. `wallpapers` expands to the bitmap picker configured by
`content/site.json` and `assets/backgrounds/`.

App options include `multi: true` for new instances, `integrated: true` for
trusted shadow-root utilities, `plain: false` to omit desktop-only apps from
the [plain mirror](#plain-html-mirror), and `allow` for iframe permissions such
as `serial; usb` or `midi`.

`minWidth` and `minHeight` set the smallest window box an app can be resized
down to, in pixels. They are the size at which the app's own layout still fits
without its page scrolling or anything being cut off, so dragging an edge simply
stops there instead of hiding part of the app. Windows open no smaller than this,
saved desktops are grown back up to it, and the browser shrinking pushes windows
no further. The floor gives way only on a desktop too small to hold it (a phone),
where the app's own narrow layout takes over. Without them every window stops at
320 × 180. Fixed windows ignore `minWidth`.

The numbers are measured rather than guessed: serve the site and run
`node scripts/measure_app_minimums.mjs` (it needs Playwright) after changing
an app's layout. It opens each app on the desktop, finds the narrowest width
that still fits inside the app's default height, and reports the height
needed at that width. An app whose layout stacks into one column when narrow
gets the width just above the stacking point, rather than a tall, thin minimum.
Internal panels that scroll by design (a long settings sidebar, a track list,
an editor) are fine, as long as they keep enough room to work in. The page
itself scrolling, a toolbar running out of room, an editor or list squashed
below 100px, or a label spilling out of its button is what counts as not
fitting.

An app can request a natural window size with a bubbling, composed
`clackos-resize` event:

```js
host.dispatchEvent(new CustomEvent('clackos-resize', {
  bubbles: true, composed: true, detail: { width: 320, height: 420 }
}));
```

Keep the `menu.json` size close to the usual result to avoid a loading jump.

An app closes itself by posting `{ type: 'clackos-close-window' }`.

Application links may include query strings but can launch only registered
apps. The Markdown Editor can create links for registered apps, files, inline
OpenSCAD, Markdown windows, and desktop actions.

#### Applications

- `applications/appearance.html` — live wallpaper and theme chooser. Settings
  persist locally; the site default can be committed to `content/site.json`.
- `applications/recorder.html` — Windows 98-style microphone and WAV recorder
  with editing, mixing, speed, volume, echo, reverse, and shared clipboard.
- `applications/modem.html` — ClackMo encodes text as WAV audio using fifteen
  modem, signalling, radio, cassette, timecode, and PSK protocols. Parameters
  are editable and output can be sent to Sound Recorder.
- `applications/modem-rx.html` — ClackDem decodes thirteen of those modes from
  files, shared audio, or a live microphone, with tuning measurements and a
  timestamped event log. Shared DSP and UI code lives beside both apps.
- `applications/scope.html` — audio oscilloscope for microphone, files, or a
  test tone, with sweep, roll, X-Y, FFT, triggering, persistence, measurements,
  PNG export, and saved instrument settings.
- `applications/clacksweeper.html` — Minesweeper with standard and custom
  boards, keyboard play, sound, saved times, and automatic window sizing.
- `applications/clackmaze.html` — ClackMaze, a first-person maze drawn a
  pixel at a time in the theme palette: dither fog on the walls, the desktop's
  checked drop shadow for a floor. The score is the length of the line walked
  from start to beacon, drawn behind the player in the highlight colour; par is
  the true shortest walkable line, found over a visibility graph of wall corners
  grown by the player's width. Small, medium and large mazes have two, three and
  five floors joined by lifts set into the outside walls, each serving a run of
  floors and every neighbouring pair served by at least two. They run like a
  building's: Space calls the car (from the landing, or with the doors in reach
  ahead), the doors slide open and shut on a timer and bounce off a player
  standing in them, a floor button or number key sends the car off, and a
  pixel-font indicator over the doors counts the floors with a direction arrow.
  A ride adds a metre per storey to the line. Strip lights run down the middle
  of every passage, each floor wired in zones with one wall switch each (E
  flicks the one ahead); light is kept in a per-floor lightmap that tints the
  halftone toward the highlight colour near a tube and lays on more dither
  where the lights are off, and about one tube in twenty flickers. The map
  shows only the current floor. Maze numbers are seeds, and best lines are kept
  in `localStorage`.
- `applications/solitaire.html` — MIT-licensed Klondike with saved games,
  scoring, undo, hints, and auto-complete. Sources and licence are in
  `vendor/solitaire/`.
- `applications/qbasic.html` — QBasic 1.1 in vendored js-dos 6.22.60
  (GPL-2.0), with help, clipboard paste, and demo programs. Run
  `scripts/build_qbasic_programs.py` after changing the DOS 8.3 files in
  `content/applications/qbasic/programs/`.
- `applications/video/index.html` — local video/audio editor with native
  preview and FFmpeg WebAssembly export to common media formats.
- `applications/pdf-reader/index.html` — MuPDF.js 1.28.0 reader with lazy
  rendering, search, zoom, passwords, local/website files, and `?file=` URLs.
  MuPDF is vendored under `vendor/mupdf/` (AGPL-3.0).
- `applications/chat.html` — ClackChat, a local chat with a small language
  model on WebGPU; `chat-worker.js` runs the vendored Transformers.js
  text-generation pipeline. The `MODELS` catalogue at the top of the page's
  script is the whole list: PrismML's 1-bit Bonsai 1.7B, 4B and 8B and ternary
  Bonsai 1.7B, 4B and 8B (291 MB to 2.2 GB), with Qwen 3.5 0.8B and Liquid
  LFM 2.5 1.2B Instruct alongside for comparison. Each entry names a
  shader-f16 build and a plain fallback, and the picker disables a model whose
  only build needs f16 on a GPU without it (ternary 8B). The choice is
  remembered, a cached model starts without the gate, and Chat → Change Model
  terminates the worker to free the GPU memory. Bonsai 2 27B is not offered:
  it is 5.9 GB and runs only on purpose-built WebGPU kernels, not this runtime.
  A meter in the message box shows how much of the model's context window the
  conversation fills and how many tokens are left, counting up live while a
  reply streams; clicking it, or View → Show Context, lists the system prompt
  and every message with its token count, plus the chat template's own role
  markers. The worker does the counting with the model's tokenizer and chat
  template, and reads the window from `max_position_embeddings` in the model's
  config (32k for Bonsai 1.7B and 4B, 64k for 8B, 128k for LFM 2.5, 262k for
  Qwen 3.5) — the trained length, not a measure of what a given GPU can hold.
  Before each reply it drops the oldest exchanges until the conversation
  leaves room for a full-length reply (1,024 tokens, or a quarter of a smaller
  window); dropped messages stay on screen, faded, and stay out of the model's
  view from then on. A single message too long for the window is refused and
  handed back to the text box, with any files it carried.

  Files can be attached with the button in the message box, Chat → Attach
  Files…, drag and drop, or paste. Nothing is uploaded: the File API hands the
  page the bytes and their text goes into the prompt, each file fenced and
  named ahead of the question. Each chip shows the file's token count, and is
  outlined red if it will not fit in what is left of the window. The models
  are text-only, so anything that decodes as text is accepted (up to 2 MB),
  images, audio, video and other binaries are refused with a reason, and PDFs
  are turned into text page by page with the vendored MuPDF.js, imported only
  when the first PDF is attached since its WebAssembly is 10 MB. A PDF with
  no text layer — scanned pages — is refused rather than sent empty.

  The page is laid out like the familiar hosted chat apps: past chats in a
  column on the left, the conversation in a centred column, and a rounded
  message box at the foot holding the attach button, the context meter and a
  round send button that turns into a stop button while a reply is written.
  A fresh chat shows four suggestion cards instead of an empty log. Below
  640px wide the chat list becomes a drawer over the conversation; in a wide
  window it can be hidden (View → Hide Chat List), which is remembered. The
  header names the chat and the loaded model, and clicking the model is
  Change Model.

  Chats are saved in this browser's IndexedDB (database `clackos-chat`, one
  record per chat) and nowhere else, grouped Today / Yesterday /
  Previous 7 days / Previous 30 days / by month, searchable by title and
  text, each tagged with the model that last answered in it. An entry is
  created by a chat's first message, so a New Chat nobody typed into leaves
  nothing behind. Each message keeps what the model was sent (attached files
  inlined) as well as what the page shows, so a reopened chat carries on
  where it left off. IndexedDB rather than localStorage because attached files
  make chats big: localStorage stops at about 5 MB a site, IndexedDB may use a
  share of the free disk. The first saved chat asks for persistent storage
  (`navigator.storage.persist()` — Chrome decides by itself, Firefox asks the
  visitor) so the browser does not clear chats under disk pressure. If a save
  still hits the quota, the oldest chats are purged until it fits, and the
  status line says how many went; a single chat too big on its own gives up
  its file text last of all. Chats saved by the earlier localStorage version
  (`clackos-chat-history`) are moved across once, on first load. Opening a
  chat recorded with a different model asks whether to switch to it or keep
  the loaded one, saying whether the switch means a download; with no model
  loaded, the picker simply starts on the chat's model. Switching chats mid-reply keeps
  what had streamed so far in the chat it was asked in. With no model loaded,
  or no WebGPU, saved chats can still be read. Chat → Rename, Export as
  Markdown and Delete act on the open chat; Help → Clear All Saved Chats
  removes them all.

  Replies are rendered from markdown by a small renderer of the page's own
  rather than `assets/js/markdown.js`: model output is untrusted, so it is
  escaped first and only text formatting is put back — headings, lists,
  quotes, inline code, links (opened only on a click) and fenced code, which
  goes through `assets/js/highlight.js` and gets a Copy button. Raw HTML, images
  and the site's `@[…]` embeds stay as text, so a reply can never make the
  page fetch anything. Each reply has Copy and, on the last one, Regenerate,
  with its token count and speed. Help is a single dialog — About, Using it,
  Privacy and saved chats (with how much storage the site is using), and
  Credits and licences: the model in use, Transformers.js, ONNX Runtime,
  MuPDF.js and the other models offered, with their licences, which used to
  be a strip along the bottom of the window. Help → Privacy & Saved Chats and
  Help → Credits & Licences open it at those sections.
- `applications/audiogen/index.html` — local text-to-audio workspace; prompts
  and WAV output stay in the browser. Five models share one interface: **Meta
  MusicGen Small** (music, 656 MB), **Google Magenta RealTime 2** (music,
  48 kHz stereo, 1.6 GB), **Supertone Supertonic** (English speech at
  44.1 kHz, ten voices, 263 MB), **Microsoft SpeechT5** (English speech, seven
  CMU Arctic voices, 230 MB) and **Meta MMS TTS** (speech in eight languages,
  109 MB each). Four of the five are everything the vendored Transformers.js
  implements — its text-to-audio mapping is VITS, MusicGen, Supertonic and
  SpeechT5. Magenta RealTime 2 is the exception and is described below.
  `model-catalog.js` is the single source for what the interface shows — the
  wording around the text box, the preset chips, and every slider and dropdown
  are built from the selected entry — and `family` picks the worker adapter,
  which returns planar samples and leaves the resampler, the speech
  normalisation and the WAV encoder shared. Speech is spoken a sentence at a
  time and joined up, because SpeechT5 stops partway through anything longer
  than about seventy characters; the split is also the progress figure.
  SpeechT5 and MMS have no speed of their own, so their Speed control resamples
  the finished clip and moves the pitch with it; Supertonic predicts its own
  durations and is given the speed directly. The layout fills the window
  instead of scrolling — a rail for the model and its controls, text and
  waveform on the right — becoming one column below 760 px wide, and dropping
  the slider captions before the Generate button in a window shorter than
  640 px.

  **MusicGen** carries one build per device: a `shader-f16` adapter fetches the
  GPU build (~640 MB) and decodes on the GPU, anything else fetches the q8/fp32
  build (~656 MB) and decodes on the CPU. The 8-bit weights are not sent to the
  GPU because the WebGPU backend has no integer matmul and widens them on every
  dispatch. The GPU build is fp16 except for two sessions. The decoder is q4:
  `decoder_model_merged_fp16.onnx` is a bad export that no backend will parse
  (both If branches return outer scope values directly), and q4 lands on
  MatMulNBits, which WebGPU has kernels for. `encodec_decode` stays on the CPU
  at fp32, because it runs once per clip where the decoder above it has run a
  thousand times — the same reasoning that keeps `prepare_inputs_embeds` on the
  CPU in the Text to Image worker — and that keeps the build on a file the app
  has actually run. An adapter can still refuse the model mid-load, so the CPU
  build is also a retry — and because a half-built session leaves the runtime
  in a bad way, the retry replaces the worker rather than reloading inside it.
  The worker reports the device it finished on and the status line names it.

  **Magenta RealTime 2** does not go through Transformers.js at all, because it
  cannot: it is three models in nine ONNX graphs with no HuggingFace config
  between them, and the loop that carries a windowed KV-cache from one 25 Hz
  audio frame to the next lives in the host rather than in any graph. So
  `content/applications/audiogen/mrt2/` is that host — MusicCoCa turning the
  prompt into twelve style tokens, the Depthformer writing twelve audio tokens
  per 40 ms frame, and SpectroStream decoding them to 48 kHz stereo — driven on
  ONNX Runtime directly, vendored for this purpose in `vendor/onnxruntime-web/`
  (the JavaScript only; it reads its WebAssembly out of `vendor/transformers/`,
  where the same build already sits). Structure and constants follow the
  reference runtime published with the ONNX export.

  Three things that runtime does not give you had to be built. MusicCoCa ships
  Google's `spm.model` protobuf rather than a tokenizer.json, so `mrt2/`
  parses it and does the SentencePiece Unigram segmentation itself —
  `scripts/check_musiccoca_tokenizer.py` checks that against Google's own
  implementation, and should be run after touching it. Its mapper takes a fixed
  seed-0 noise vector, generated by `scripts/build_mrt2_noise.py` rather than
  pasted in as a blob. And ONNX Runtime neither reports download progress nor
  caches anything, which at 1.6 GB is the difference between a usable app and
  an unusable one, so `mrt2/loader.js` does both — a second visit fetches
  nothing. Expect roughly twenty seconds of work per second of music on a
  processor: the graphs are full-precision because the WebAssembly backend has
  no half-precision kernels and casts the smaller fp16 build on every
  operation.
- `applications/files.html` — read-only browser for repository and website
  media, shared by app file pickers. Associations live in
  `content/file-associations.json`. Rebuild the legacy-media catalogue with
  `python3 scripts/build_media_index.py`; uploaded media is listed live.
- `applications/text.html` — plain-text editor with local and website file
  access and startup associations for common text formats.
- `applications/calendar.html` — month and upcoming views for CSV and read-only
  Luma events, with Markdown notes, Maps links, local CSV access, GitHub commit,
  and `?view=upcoming` or `?date=YYYY-MM-DD` startup options.
- `applications/browser.html` — iframe browser for routed HTTP(S) links, with
  history, home, reload, and external-tab fallback. PDFs open in PDF Reader.
- `applications/circuit.html` — themed CircuitJS1 simulator (GPLv2, vendored in
  `vendor/circuitjs1/`). Startup accepts `?circuit=<name>.txt` or exported
  `?ctz=` data.
- `applications/gamma-table.html` — mono or RGB LED gamma-table designer with
  editable curves, previews, memory estimates, and Arduino/C, MicroPython, or
  CSV export.
- `applications/serial-console.html` — ClackTerm Web Serial console with a demo
  device, protocol interpreters, plotting, logging, macros, and serial/USB
  permission support.
- `applications/midi-console.html` — MIDIterm Web MIDI monitor and sender with
  decoded messages, channel/type filters, activity lanes, plotting, recording,
  and demo input. MIDI parsing is shared with ClackTerm. The side panel's
  sections fold away (Ports and Show start open), and the desktop remembers
  which are open.
- `applications/kicad.html` — KiCanvas schematic and board viewer (MIT,
  vendored in `vendor/kicanvas/`) with local files and `?file=` startup. Run
  `scripts/build_kicanvas_theme.py` after updating the vendor bundle.
- `applications/model-viewer.html` — local STL, STEP, OBJ, 3MF, and GLB viewer
  sharing `assets/js/model-scene.js` with inline models. It supports materials,
  lighting, animation, axes, wireframe, deformation, authored GLB features, and
  optional upload with a ready-made `@[model]` directive. `.gltf` is unsupported
  because it depends on separate files.
- `applications/eecircuit.html` — MIT-licensed ngspice/WebAssembly netlist
  simulator with WebGL plots. The unlicensed schematic editor is omitted from
  the vendored copy under `vendor/eecircuit/`.
- `applications/markdown.html` — EasyMDE editor with the site's renderer,
  preview, local and website files, media insertion, post templates, and GitHub
  commit. Startup accepts `?repo=` or `?open=`, `view=rendered`, and `?new=post`.
  Repository and branch settings come from `content/site.json`; tokens stay in
  memory.
- `applications/theme.html` — theme editor with isolated preview, local CSS
  access, and GitHub commit to `assets/themes/` and `content/site.json`.
- `applications/python.html` — Pyodide and CodeMirror IDE with editor, worker
  execution, REPL, variables, stoppable runs, keyboard `input()`, and local
  files. Pyodide is vendored; `micropip` packages are downloaded at runtime.
  Its **Learn** menu opens a 30-lesson beginners' course beside the editor
  (see "Learn Python" below). Startup accepts `?lesson=<id>` to open one
  lesson and `?learn` to carry on where the learner left off; the
  Applications menu's "Learn Python" entry is the latter.
- `applications/openscad.html` — OpenSCAD WebAssembly editor and worker-based
  three.js preview with local SCAD/STL access and GitHub publish. Startup accepts
  `?src=`, `?code=`, and `&render=1`.
- `applications/paint.html` — multi-instance bitmap editor with layers,
  drawing and selection tools, transforms, seam-carved scaling, filters,
  tile-preview tools, local/website files, PNG upload, and desktop wallpaper
  export. It also imports raw framebuffers, imports/exports microcontroller
  arrays, offers multiple resamplers and Swin2SR upscaling, and runs MODNet,
  DeepDream, and Janus text-to-image locally without uploading images.

Generate committed PNG wallpapers with `scripts/build_background_tiles.py`
(requires Pillow). Generate the trimmed DeepDream weights in
`vendor/inception5h/` with `scripts/build_inception5h_weights.py` (requires
NumPy).

### Learn Python

The Python IDE's Learn menu turns it into a course: a lesson pane on the left,
the editor, shell and Variables pane beside it, and a **Check** button (F6)
that runs the learner's program and marks it. Opening the lessons inside the
desktop asks the window to grow to fit the extra pane; a window that cannot
grow wide enough drops the Variables pane rather than squeezing the text.

Everything lives in `content/applications/python/`:

- `worker.js` — the interpreter, in a module worker, and the checking helpers.
- `input-sw.js` — the service worker that lets `input()` wait for the keyboard.
- `learn.js` — the lesson pane, progress and checking.
- `lessons/lessons.json` — the course: parts, and lessons in order, each an
  `id` (the file name without `.md`) and a title for the contents page.
- `lessons/<id>.md` — one lesson each.

**Writing a lesson** needs no JavaScript. It is markdown in the site's own
dialect (rendered by `assets/js/markdown.js`), and a few fenced blocks with a
second word on the fence carry the exercise; they are lifted out before the
prose is rendered:

| Fence | Meaning |
| --- | --- |
| ` ```python starter ` | put in the editor when the lesson first opens |
| ` ```python solution ` | the worked answer behind Learn → Show the solution |
| ` ```python check ` | Python run after the learner's program; an `assert`'s message is the feedback |
| ` ```text output ` | what the program must print, compared line by line (trailing spaces ignored) |
| ` ```text input ` | lines typed into `input()` during a check, one per line |
| ` ```hint ` | one hint; several are revealed one at a time, in order |

Everything after a `## Your turn` heading is drawn as the task. Every other
` ```python ` block gets a **Try it** button that loads the example and runs it;
the learner's own code is kept, and "↩ My code" brings it back. Frontmatter
`success:` sets the line shown when the check passes.

A check runs in a copy of the program's globals, so it can read the learner's
variables and call their functions, and it has these helpers:

- `OUTPUT`, `LINES`, `SOURCE` — what was printed, the same split into lines,
  and the program's text.
- `uses('For', 'While')`, `calls('print')`, `defines('area')`,
  `how_many('If')` — questions about the program's syntax tree, named as in
  Python's `ast` module (`FloorDiv`, `JoinedStr`, `Break`, …), for asking
  for "a loop" rather than only the answer.
- `run_with('Ada', 36)` — run the whole program again from fresh with those
  answers typed and return what it printed, so every branch of an `if` can be
  tried. Running out of answers raises `EOFError` instead of waiting.
- `capture(fn, *args)` — what one of the learner's functions prints.
- `last_line(text)` — the last non-blank line of some output.

A learner's own name always wins over a helper's, so a program with a variable
called `capture` is checked against that variable.

Before committing a lesson, set the editor to its `solution` and press Check
(it must pass), then to its `starter` (it must not). Progress, the current
lesson and each lesson's code are kept in `localStorage` under
`clackos.python.learn`; a desktop window also remembers its open lesson
through `ClackOSAppState`.

**How `input()` works.** Python's `input()` blocks, and the interpreter runs in
a worker that has to sit and wait for the main thread. On a cross-origin
isolated page it would wait on a `SharedArrayBuffer` with `Atomics.wait`
(`worker.js` does use that route when it is available), but the site does not
send COOP/COEP headers: they would break every third-party embed on the
desktop. Instead the worker makes a synchronous request to a URL that does
not exist, and `input-sw.js` holds it open until the page posts the line typed
into the shell. The service worker is scoped to `content/applications/python/`,
which holds no pages, so it controls nothing but the worker, answers only that
one URL and passes every other request through. The worker is a real file
there, rather than the blob it used to be, so that it falls inside the scope.
The worker probes the service worker before trusting it, and in a browser that
offers neither route, `input()` raises a plain error rather than hanging.

### Adding a whole new menu

1. Create `content/<name>/` with a `menu.json`.
2. Add `<name>` to the `menus` array in `content/site.json`.

## Saved desktops and shareable links

ClackOS stores window layout, scroll positions, theme, wallpaper, and opt-in app
state in `localStorage` under `clackos-session`. Returning visitors restore this
snapshot; first-time visitors use the `boot` list in `site.json`.

**View → Copy link to this desktop** encodes the same snapshot into the URL
after a `#`, deflate-compressed and base64url-encoded:

```
https://clacktronics.co.uk/#desktop=zVNNb9swDP0rgs9x4qRJm...
```

Fragments are not sent to the host. Shared links can open only registered apps
and safe Markdown paths under `content/`. If app state makes the URL too large,
only the layout is included.

A `?open=` query names one window to bring to the front at boot, on top of
whatever desktop was restored — `index.html?open=file/blog.md` or
`index.html?open=app:applications/paint.html`. The plain mirror's footer link
and a standalone app's "ClackOS" link use it so switching to the desktop keeps
your place. It passes the same checks as a shared link and is removed from the
address once read.

**View → Forget saved desktop** removes the snapshot and disables saving until
the next load. Reboot options differ in scope:

- **File → Restart** clears the desktop snapshot but keeps theme, wallpaper,
  and app data.
- **View → Reset** confirms, then clears local/session storage, the theme
  cookie, and Cache Storage. IndexedDB is retained.

### The shared image filters

`assets/js/clack-fx.js` holds the maths behind ClackPaint's Effects menu — the
blurs, the distorts, Pixel Sorting, Sonification, the lot. It began as a
section of `paint.html` and moved out when Video Lab wanted the same filters
frame by frame. Two neighbours complete the set: `paint-dither.js` carries the
dither algorithms and `paint-retouch.js` the bilateral blur that Surface Blur
and Clarity are built on. `paint-matte.js` holds the background matting, and is
the odd one out: it stays an ES module, because ClackPaint's matting worker
imports it that way. Video Lab's filter worker is a classic one and reaches it
with a dynamic `import()`, which classic workers do allow.

All three are plain scripts that hang one object off `globalThis` rather than
ES modules, because both callers need them that way: `paint.html` is one large
inline script that cannot `import`, and Video Lab's render workers pull them in
with `importScripts`.

```js
ClackFX.EFFECTS['pixel-sort'].run(imageData, values)  // → fresh ImageData
ClackDither.apply(imageData, 'error-diffusion', ClackDither.normalise(...), colours)
```

A filter is a pure function of pixels and its dialog's values, which is what
lets one `run()` serve a paint layer, a live preview and the four hundredth
frame of a clip. Three of them need something the picture cannot supply — the
two colours Clouds paints between, and the point Selective Colour was aimed at
— and the caller passes those in:

```js
ClackFX.setContext({ fg, bg, pin });
```

`ClackFX.WAVES` is the same four oscillator shapes Sonification runs on,
exported so Video Lab's motion cards need no second set of them.

`EFFECTS[id].fields` describes the controls, and both apps generate their
panels from it rather than listing filters by hand, so a filter added here
appears in both. Some fields carry a `when` predicate deciding whether they
apply to the current settings, and a few carry a `label` that is a function
rather than a string; a panel that skips either will show controls that do
nothing and, in the second case, a function body where a name should be.

**Adding a filter** means adding one entry to `EFFECTS` — nothing in either
app needs to learn about it. Changing an existing one changes it in both, so
check the result in ClackPaint *and* over a clip in Video Lab.


### Letting an app remember its own state

Apps opt in with `assets/js/app-state.js`. Add the script, then either hand
over the whole form or describe the state yourself:

```html
<script src="../../assets/js/app-state.js"></script>
<script>
/* every input, select and textarea with an id */
ClackOSAppState.connect({ controls: true });

/* or a shape of your own */
const session = ClackOSAppState.connect({
  save: () => ({ text: editor.value, caret: editor.selectionStart }),
  restore: saved => editor.value = saved?.text || ''
});
editor.addEventListener('input', () => session.schedule());
</script>
```

`connect()` returns `{ report, schedule, capture, apply }`; `schedule()` is a
debounced report. `controls: true` watches identified form controls and fires
`input`/`change` after restoring them. Use `dispatch: false` and a custom
`restore` callback when that is unsuitable. State is JSON, limited to 64 KB per
window, and ignored when the app runs outside ClackOS.

## Plain HTML mirror

`plain/` is a generated, crawlable HTML mirror of the Markdown content. It keeps
the theme, embeds, sanitisation, and heading anchors; `window:` links become
normal page links and `app:` links open standalone apps. Entries marked
`"plain": false` are omitted. The desktop and mirror link to each other: each
mirror page's "Switch to the ClackOS desktop version" link carries
`?open=<markdown path>`, so the desktop opens with that page's window in front.

Do not edit `plain/` directly. The generator also writes `sitemap.xml`,
`robots.txt`, `feed.xml`, and `404.html`. The
`.github/workflows/plain-mirror.yml` workflow runs after content changes. To
rebuild locally:

```sh
python3 scripts/build_plain_site.py
```

## Search engines

Because the desktop has no per-page URLs, the **plain mirror is the crawlable
site**. Its generator writes:

- titles, descriptions, Open Graph, Twitter cards, and canonical links;
- root `sitemap.xml`, `robots.txt`, `feed.xml`, and `404.html`;
- `BlogPosting` JSON-LD on posts and `WebSite`/`Organization` data on home.
  Social profiles come from `sameAs` in `content/site.json`.

### Titles that have two jobs

Use frontmatter `title:` for the window and optional `seoTitle:` for `<title>`
and `og:title` when search results need more context.

### Sitemap dates

`<lastmod>` uses the last Markdown commit; untracked posts fall back to their
filename date. Generator workflows use `fetch-depth: 0`. Shallow clones omit
`lastmod` instead of writing misleading dates.

### The blog feed

`feed.xml` is a newest-first RSS 2.0 feed of indexable posts and is advertised
by the desktop and every mirror page.

### Applications

Hand-written apps carry their own description, canonical, Open Graph, and
robots tags. The generator includes apps with a canonical link and no
`noindex` in the sitemap. App canonicals use the live origin directly, so a
domain change requires updating them.

Indexed apps also receive generated `WebApplication` JSON-LD based on their
menu entry and meta description:

```sh
python3 scripts/build_app_metadata.py          # rewrite metadata
python3 scripts/build_app_metadata.py --check  # verify only
```

Edit the app's meta description rather than the generated block. Mirror and
deploy workflows run this generator automatically.

### The 404 page

The generated, `noindex` 404 page links to current and archived content;
`.htaccess` selects it with a `SUBDIR`-aware `ErrorDocument`.

Before that page is reached, `.htaccess` sends addresses from the two earlier
sites to where their content lives now, with permanent (301) redirects:

- **The Jekyll site (2015–2026).** `/byom` (any case, the address printed in
  the book) goes to the BYOM page in the plain mirror, and `/byom/…` to the
  book's files under `content/file/euroclack/byom/`. The EuroClack pages and
  kit folders, the Lazertran and Press-n-Peel pages, `/about.html`, the
  `/pageN` blog index and every `/YEAR/Title.html` post are mapped one by one.
  Pages with no counterpart here (`/research/drumlab/…`, `/design`, `/crab/`)
  go to the frozen copy under `/archive/clacktronics2015/`.
- **The WordPress site (2011–2014).** Its `/category/post-slug/` addresses are
  matched on the post slug alone, under any prefix, and sent to the post in
  `plain/blog/`; `/feed/` goes to `feed.xml`. These rules never fire for a
  file or directory that really exists.

Redirects point at the plain mirror because a desktop window has no URL of
its own. A new blog post needs nothing here; a renamed or removed page does.

The site root is the canonical home page. `index.html` uses `./`, and the
mirror home points back to the root; the sitemap includes the root rather than
`plain/index.html`. Keep the shell title and description aligned with
`content/file/home.md`.

Descriptions fall back from `description:` to a non-date `tagline:` and then
the first paragraph, trimmed to about 155 characters. Add `description:` when
that fallback reads poorly. `robots: noindex` excludes a page from indexing and
the sitemap.

Absolute metadata URLs use:

- `siteUrl` in `content/site.json` by default;
- the `SITE_URL` environment override, derived from `SUBDIR` during deployment.

`SUBDIR` is currently empty. Set it in `.github/workflows/deploy-purely.yml` to
stage both deployed files and generated URLs in a subfolder.

## Self-hosted fonts and three.js

The typefaces and three.js are served from this repository rather than from
Google Fonts and jsDelivr, so a page makes no request to either: nothing is
disclosed to them, the desktop works when they are blocked or unreachable, and
what a page loads cannot change underneath it.

- **Fonts.** IBM Plex Mono (400–700) and Dosis (500–700) live in
  `vendor/fonts/` as `.woff2`, with each family's OFL licence beside it.
  `assets/css/fonts.css` declares them, and every page — `index.html`, each
  app, the plain mirror and `404.html` — links that one stylesheet. A face is
  only downloaded when text is actually set in it, so declaring every weight in
  one file costs nothing. The Latin and Latin Extended subsets are included,
  split by `unicode-range` exactly as Google served them.
- **three.js.** `vendor/three/` holds the minified module build and the addons
  the site imports (`OrbitControls`, the STL/OBJ/3MF/glTF loaders and the Draco,
  Basis and meshopt decoders glTF needs), with their own imports followed. The
  import maps in `index.html`, the 3D Model Viewer, OpenSCAD, the Markdown
  Editor and the mirror's pages point `three` and `three/addons/` there.

Both are written by `scripts/vendor_web_deps.py`, which downloads the pinned
packages from npm. Re-run it to change a version or add a weight; to use a
three addon that is not vendored yet, add it to `THREE_ADDONS` in the script
first, or the import will 404. A new page gets the fonts by linking
`assets/css/fonts.css` with the right number of `../`.

Still loaded from a CDN, each by one application and only when it is used:
MathLive and the Compute Engine (Graphing Calculator), `openscad-wasm`
(OpenSCAD), `occt-import-js` (STEP files in the 3D Model Viewer) and the FFmpeg
core (Video Lab, ClackMosh). KiCanvas's own bundle also asks Google Fonts for
its interface faces on a page with a `@[kicanvas]` embed.

## Visitor statistics

Visits are counted with [GoatCounter](https://www.goatcounter.com): no
cookies, nothing stored in the visitor's browser, so no consent banner. The
browser sends each hit (path, title, referrer, screen size) straight to
GoatCounter, which keeps the counts and shows them on its dashboard. Nothing
is written on this site's host.

`assets/js/analytics.js` is the only place the endpoint
(`https://clacktronics.goatcounter.com/count`) is named. It is loaded by
`index.html`, by every app page under `content/applications/` (next to
`app-home.js`) and by every page the plain mirror generator writes, the 404
page included. A new app should load it too.

What is recorded:

- **The desktop** — one hit for the page itself, then one per window as it
  opens, under `/desktop/<id>`: `/desktop/file/blog.md`,
  `/desktop/applications/paint.html`. Windows brought back from a saved desktop
  or a shared desktop link are not counted again.
- **A standalone app page or a mirror page** — an ordinary page view under its
  canonical URL.
- **An app inside a desktop window** — only the window hit above. GoatCounter
  ignores framed pages, and an integrated app runs in the desktop document,
  where the script has already run.

GoatCounter ignores `localhost`, so working on the site locally adds nothing
to the numbers.

## Deploying to a web host (purely.website)

`.github/workflows/deploy-purely.yml` runs on relevant pushes to `main` or
manually and uses SSH/rsync to publish changed files. It never deletes remote
files and excludes VCS/CI files, scripts, notes (`README.md`, `todo.md`, and
`CLAUDE.md`), `.gitignore`, and upload folders. Documentation-only commits do
not deploy; generator script changes do. Set `SUBDIR` to stage in a subfolder.

Because rsync does not delete, files published before being excluded must be
removed from the host manually, for example:

```sh
rm public_html/CLAUDE.md public_html/.gitignore
```

### Caching

Nearly everything on the site is updated in place under the same filename, so
the root `.htaccess` sends `Cache-Control: no-cache` for the text files — HTML,
JS, CSS, JSON, markdown, CSV and XML. That keeps the browser's copy but makes it
revalidate on every use: an unchanged file costs an empty `304`, and a deploy
shows up on the next request rather than whenever a heuristic expires.

The desktop asks for the same thing from its side. `fetchFresh` in
`assets/js/clackos.js` (and the events reader and the editors that read
`site.json`) fetch with `cache: 'no-cache'`, so menus and markdown are
revalidated even on a host that sends no header at all — `python3 -m
http.server` included. They do not add a cache-busting query string: a unique
URL per request can never be answered with a `304`, so every visit downloaded
every file in full.

The one exception is `vendor/graphite/assets/`, whose filenames carry a content
hash and are cached for a year by that folder's own `.htaccess`. It sets the
header from a `<FilesMatch>` because Apache applies file sections after
directory ones — a bare `Header` line there would lose to the root rule.

Images, fonts, media and Wasm get no header and keep the host's defaults.

### The move from `/temp/` to the root

The site was previously staged under `/temp/`. The root `.htaccess` redirects
old URLs, but the deploy never deletes or moves uploaded media. Complete these
host steps manually:

1. **Move legacy media into `assets/old_assets/`:**

   ```sh
   cd public_html/assets
   mkdir -p old_assets
   # everything that was there before the repo's assets/ landed on top of it
   mv 643_*.jpg *.gif thumb_*.jpg … old_assets/
   ```

2. **Move the uploads.** `mv public_html/temp/assets/uploads public_html/assets/uploads`
3. **Move the config above the web root.**
   `mv public_html/temp/assets/upload-config.php ~/upload-config.php`. Remove
   stale `base` or `dir` settings that still point to `/temp`.
4. **Delete the old copy** with `rm -rf public_html/temp` only after verifying
   the root deployment.

`assets/uploads/` and `assets/old_assets/` are outside Git and excluded from
deployment.

Required Actions secrets are `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, and
`DEPLOY_PATH`; `SSH_PORT` is optional and defaults to 22.

## Uploading images, video and 3D models

Large media is uploaded directly to the web host instead of Git:

- **Markdown Editor:** upload or drag media to insert an image, video, model,
  or file link.
- **3D Model Viewer:** upload the open model and copy its URL or `@[model]`
  directive.
- **ClackPaint:** upload the current image as PNG and copy its URL.

`assetUpload` in `content/site.json` points to `assets/upload.php`. It stores
files under ignored, deployment-safe `assets/uploads/YYYY/MM/` paths.

**One-time setup:** copy `upload-config.example.php` on the host, set a strong
`token` such as one from `openssl rand -hex 32`, and keep the config outside the
public repository. Paste the token into upload dialogs; it remains in memory
for the session. Leave `base` and `dir` unset for a root deployment.

`upload.php` checks `$CLACKOS_UPLOAD_CONFIG`, its own directory, and four parent
directories. Prefer `/home/USER/upload-config.php`, above the web root, so
deployments cannot overwrite it.

Upload errors distinguish missing or invalid config, an unset token, and the
unchanged example token.

Uploads require a constant-time-checked token, use type allow-lists and content
inspection, generate server-side filenames, enforce a 100 MB default cap, and
disable script execution in upload folders. Model formats are validated from
their structure rather than trusting names or MIME labels.

## Developing locally

`fetch()` doesn't work over `file://`, so serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```
