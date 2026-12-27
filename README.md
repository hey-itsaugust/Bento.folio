# bento.folio

**Design a portfolio you can actually take with you.** bento.folio is a free, open-source portfolio editor for designers, developers and creators. Build in your browser, preview your work, and export an HTML page to host anywhere. No account or build step required.

[**Open Studio V2 →**](https://bentofolio-tan.vercel.app/v2/) · [Open Classic V1 →](https://bentofolio-tan.vercel.app/) · [MIT License](LICENSE)

Studio V2 is the visual block editor for a polished portfolio; Classic V1 is the playful editor for interactive previews, GitHub import and career tools.

![MIT](https://img.shields.io/badge/license-MIT-7152ed) ![Built with vanilla JavaScript](https://img.shields.io/badge/stack-vanilla%20JS-f7df1e)

## Screenshots

### Studio V2

![Studio V2 portfolio editor with a sample portfolio](docs/screenshots/studio.jpg)

### Classic V1

![Classic V1 portfolio editor with a sample portfolio](docs/screenshots/classic.jpg)

Both screenshots show the built-in example portfolios.

## Choose your editor

| Editor | Path | Best for |
| --- | --- | --- |
| [Classic V1](https://bentofolio-tan.vercel.app/) | `/` | Bold themes, interactive modes, GitHub import and resume tools |
| [Studio V2](https://bentofolio-tan.vercel.app/v2/) | `/v2/` | Drag-and-drop blocks, four templates, four themes and social cards |

Use the switch next to the logo to change editors. Each editor saves a separate draft in the current browser. Switching does not transfer or delete content. Classic keeps its original storage key, `bento_folio_v2`. Studio uses `bento.studio.v2`.

## Classic V1

### Quick start

1. Open `index.html` in your browser.
2. Enter your profile and projects manually or import them from GitHub.
3. Choose a theme, layout, and font pairing. Select **Shuffle** to try a new combination.
4. Select **Export HTML** to download the selected standard Web layout as `index.html`. Publish the file with GitHub Pages, Netlify Drop, Vercel, or another static host.

### Design and layout

Choose from five themes, four layouts, and four font pairings. Change any of them without re-entering your content.

| Setting | Options |
| --- | --- |
| Theme | Neo-Brutal Pop, Acid Y2K Sticker, Matcha Risograph, Bauhaus Toybox, Pixel Arcade OS |
| Layout | Bento Grid, Split Studio, Poster Gallery, Zine Resume |
| Font pairing | Chunky Pop, Clean Studio, Wide Editorial, Sharp Grotesk |

### Interactive previews

Use **Web** for the standard portfolio preview, or select **Play** to explore your work in three interactive modes.

- **Terminal** lets you explore projects, skills, and contact details with typed commands.
- **Fake OS** presents your portfolio as a desktop with draggable windows.
- **2D Map** turns projects into stations you can visit using WASD, the arrow keys, or on-screen controls.

### Portfolio and career tools

| Tool | What it does |
| --- | --- |
| Roast My Portfolio | Reviews your portfolio and suggests improvements. |
| 7-Second Recruiter View | Simulates which details might stand out during a quick scan. The results are estimates without eye-tracking data. |
| Job Post Tailor | Compares your projects with a job description and reorders them by relevance. |
| GitHub Time Machine | Replays your project history in chronological order. |
| Portfolio Wrapped | Summarizes your work in a shareable card. |
| Ask My Portfolio | Answers questions about your work in a chat interface. |

### Save and export

Classic saves changes automatically in your current browser. Download a copy before clearing browser data or switching devices.

- **Editable draft** — Export `portfolio.json` to back up your work or continue editing in another browser.
- **Résumé** — Select **Print / Save PDF Resume** to print a copy or save a PDF.
- **Website** — Select **Export HTML** to download a static page for publishing. It uses CDN assets and requires internet access for its original typography and styling. Keep the JSON file for future edits.

## Studio V2

Start with the Designer, Developer, Photographer, or Creator template. Select a block to edit its content, drag it to rearrange the grid, and use **Preview** to check desktop and mobile layouts.

### Bring a Classic portfolio into Studio

1. Export `portfolio.json` from Classic.
2. In Studio, use **Export** to download a backup of any current draft.
3. Choose **Export → Import draft** and select the Classic file. Undo restores the previous grid until you reload.

Profile details, availability, skills, GitHub username and project content become Studio blocks. Project links use HTTP or HTTPS. Studio keeps its own styling. Classic-only modes, layouts and project metadata such as stars stay in Classic. The location image is illustrative. Its link opens a map search for the entered location.

Studio JSON drafts reopen in Studio only. HTML exports are finished standalone pages. **Share** creates a social image, with native sharing where supported. It does not publish a portfolio.

## Run both editors locally

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root. Open [Classic](http://127.0.0.1:8000/) or [Studio](http://127.0.0.1:8000/v2/). Studio needs HTTP to embed local assets during export.

Deploy the repository root as a static site. No build step is required. Keep the v2 folder and its assets together. Check both paths on a preview deployment before promoting it.

## Architecture

- `index.html` – Classic editor, its visual themes, interactive previews and Web export.
- `v2/` – Studio editor, styles, bundled images, layout templates and social cards.
- `draft-validation.js` – shared draft validation and safe project-link handling.
- `tests/` – dependency-free regression tests for imported drafts and links.

## Privacy and limitations

Drafts live in browser storage; export a backup before clearing it. Classic loads external Tailwind, Lucide and font resources, and GitHub import sends requests to GitHub. Imported project links are limited to HTTP(S). Classic's interactive previews are for the editor; HTML export gives you the selected static Web layout, not the interactive editor. Studio HTML embeds its bundled images and stylesheet, so the exported content itself can open offline after a successful export. Links to external pages still need a connection.

## Test and contribute

With Node.js 22 or newer installed, run the regression tests from the repository root:

```sh
node --test tests/*.test.js
```

GitHub Actions runs the same tests for pushes and pull requests. Before opening a PR, start a local HTTP server and verify Classic and Studio navigation, editing, draft backup/import, and HTML export. Include a screenshot or short recording for visual changes, and note any browser-specific limitations.

### Roadmap

- Add browser-level checks covering both editors, mobile preview and exported HTML.
- Bundle Classic's styling and icons for a truly offline export.
- Continue extracting Classic editing and rendering logic into focused modules.
- Add screenshots and real example portfolios for both editors.

Contributions, suggestions and reproducible bug reports are welcome.
