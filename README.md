# iStudy

**Paper-simple, open-source browser side-panel study tracker.**  
Works on **Chrome, Edge, Brave, Arc, Opera, Vivaldi, and Firefox** — opens cleanly beside any web page, pushes the page without covering it, and is resizable.

- **Pure White & Pure Black** clean Swiss-minimalist theme
- **100% Local Storage** — no sign-in, no sign-up, no tracking, no servers
- **MIT Open Source** — includes a complete GitHub Pages frontend (`docs/`) with SEO, live interactive preview, Privacy Policy, Terms, and Support pages

---

## The Paper-Style Study System

1. **Titled Study Periods (Customizable for Any Use Case)**  
   Organize your work by period — e.g. `Semester 1 — Midterm`, `Semester 1 — Final`, `MCAT Prep`, `AWS Certification`, or `Language Modules`.
2. **Courses as Expandable Folders → Tree of Chapters / Parts**  
   Each course expands into a clean tree of its chapters or study parts.
3. **4 Colored Tickable Circles per Chapter**  
   Track up to 4 study passes per chapter (default: Blue, Amber, Violet, Rose — fully customizable in Settings, 1–6 passes).
4. **4 Auto-Ticking Green Circles per Course**  
   Finish pass 1 across every chapter inside a course and **green circle #1 on the course ticks automatically**. Complete pass 2 across every chapter and green circle #2 auto-ticks — up to 4/4 full mastery. Click any incomplete green circle to highlight the remaining chapters.
5. **Inline Exam Results (%)**  
   Click the percentage pill beside any chapter to record exam or quiz percentages (`0–100%`). Each course automatically computes your average exam score and retains score history.
6. **Visible Analytics (Insights Tab)**  
   Immediately see which courses and chapters are **Most Studied** and which are **Neglected / Needs Attention**, combining pass counts and exam scores.
7. **Progress History & Consistency (History Tab)**  
   Every tick, auto-completed course round, and exam percentage is timestamped locally, powering a 14-day activity bar chart, 8-week consistency heatmap, streaks, and a filterable progress log.

---

## Project Structure

```text
istudy/
├── extension/                # Load directly as unpacked in Chrome/Edge/Brave/Arc/Opera
│   ├── manifest.json         # Manifest V3 (Chromium Side Panel)
│   ├── manifest.firefox.json # Manifest V3 (Firefox Sidebar Action)
│   ├── background.js         # Cross-browser panel launcher
│   ├── sidepanel.html
│   ├── sidepanel.css
│   ├── js/
│   │   ├── storage.js        # Local storage adapter + JSON/CSV backup
│   │   ├── logic.js          # Auto-ticking green circles, rankings & history engine
│   │   ├── charts.js         # Zero-dependency SVG charts & heatmap
│   │   └── app.js            # Interactive side-panel controller
│   └── icons/                # SVG & supersampled PNG icons (16, 32, 48, 128)
├── docs/                     # GitHub Pages frontend, SEO & legal pages
│   ├── index.html            # Landing page + live resizable split demo + JSON-LD SEO
│   ├── privacy.html          # Chrome Web Store & Firefox AMO compliant Privacy Policy
│   ├── terms.html            # MIT Terms of Use
│   ├── support.html          # Cross-browser install guide & FAQ
│   ├── app/                  # Synced live interactive web preview
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── generate-icons.py     # Pure Python PNG icon generator
│   └── build.mjs             # Builds dist/chrome, dist/firefox & release .zip bundles
└── .github/workflows/pages.yml
```

---

## Install & Run Locally

### Chrome / Edge / Brave / Arc / Opera / Vivaldi
1. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension/` folder.
4. Click the **iStudy** toolbar icon or press `Alt+Shift+I` to open the resizable side panel next to any webpage.

### Firefox
1. Build the Firefox package:
   ```bash
   node scripts/build.mjs
   ```
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select `dist/firefox/manifest.json`.
4. Click the **iStudy** icon or press `Alt+Shift+I` to toggle the native Firefox Sidebar.

### Build Release Packages & Sync GitHub Pages Demo
```bash
python3 scripts/generate-icons.py   # Regenerate PNG icons (optional)
node scripts/build.mjs              # Outputs dist/chrome, dist/firefox, zips & docs/app
```

---

## GitHub Pages Domain & Store Links

- **Live Website**: `https://siyabongadlamini.github.io/istudy/`
- **Privacy Policy**: `https://siyabongadlamini.github.io/istudy/privacy.html`
- **Terms of Use**: `https://siyabongadlamini.github.io/istudy/terms.html`
- **Support & Install Guide**: `https://siyabongadlamini.github.io/istudy/support.html`
- **GitHub Repository**: `https://github.com/SiyabongaDlamini/istudy`

In GitHub → **Settings → Pages**, set Source to **GitHub Actions** — the included `.github/workflows/pages.yml` automatically deploys `docs/` on every push to `main`. Submit `dist/istudy-chromium.zip` to the Chrome Web Store / Edge Add-ons and `dist/istudy-firefox.zip` to Firefox Add-ons using the Privacy Policy URL above.

---

## License

Released under the [MIT License](LICENSE).
