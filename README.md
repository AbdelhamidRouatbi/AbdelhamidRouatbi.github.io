# Personal website

A static site: plain HTML, CSS and JavaScript, with no build step and no dependencies to
install. All the content lives in `data/`; each page is a frame that a small script fills
in from those files, in the visitor's browser.

See **TODO-CONTENT.md** for everything you still need to provide.

## Where things go

| What | File |
|---|---|
| Name, position, bio, photo, CV, email, links, research interests | `data/profile.json` |
| News on the home page (`"show": false` hides the section) | `data/news.json` |
| Publications | `data/publications.bib` |
| Positions and education | `data/career.json` |
| Teaching and talks | `data/teaching.json` |
| Program committees, reviewing, organizing | `data/service.json` |
| Awards | `data/awards.json` |
| Photo, CV, paper PDFs | `assets/` |
| Colours (Rosé Pine dark, Rosé Pine Dawn light) | top of `css/style.css` |
| Navigation menu | `NAV` list at the top of `js/site.js` |

The site starts in dark mode. The sun/moon button switches to light, and the browser
remembers the choice.

## Previewing on your computer

The pages load their content with `fetch`, so opening `index.html` by double-clicking
it will show errors. Serve the folder instead. In a terminal opened in this folder:

```bash
python -m http.server 8000
```

(on some systems the command is `python3` or `py`), then open <http://localhost:8000>.
Press Ctrl+C in the terminal to stop it. The VS Code "Live Server" extension works too.

## Publishing on GitHub Pages

1. On GitHub, create a **public** repository named exactly `<username>.github.io`,
   where `<username>` is your GitHub username. Don't add a README or licence.
2. Upload this folder to it. With git, from this folder:

   ```bash
   git init
   git add .
   git commit -m "First version of my website"
   git branch -M main
   git remote add origin https://github.com/<username>/<username>.github.io.git
   git push -u origin main
   ```

   Or use GitHub Desktop, or drag the files onto the repository page in the browser.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute or two the site is live at `https://<username>.github.io`.

To update the site later, edit the files and push again (or upload the changed files).

**Notes**

- `.nojekyll` tells GitHub to serve the files as they are. Keep it.
- `404.html` is shown automatically for addresses that don't exist.
- A repository with any other name also works, but the site is then at
  `https://<username>.github.io/<repository>/`.
- For a custom domain, see **Settings → Pages → Custom domain**.

## Code layout

- `css/style.css`: all styles. The colour variables are at the top, one block per theme.
- `js/site.js`: navigation, footer, theme toggle and helpers, shared by every page.
- `js/icons.js`: inline SVG icons (Simple Icons and Lucide).
- `js/publications.js`: reads the BibTeX file and draws publication cards.
- `js/pages/*.js`: one small script per page.
