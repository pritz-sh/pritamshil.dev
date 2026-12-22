# Pritam Shil: personal site

A static, single-page academic portfolio with a text-to-speech theme. It has no build step and no dependencies.

## Edit your content
Everything is in **`data.js`**:
- `profile`: bio, email, links (Scholar, GitHub, CV).
- `career` (`education`, `experience`), `publications`, `projects`, `teaching`, `talks`: plain lists. An empty list (`[]`) hides that section.
- A link left empty is hidden automatically.
- Photo: put your picture at `assets/photo.jpg` and set `photo: 'assets/photo.jpg'`.
- CV: put it at `assets/cv.pdf` and set `cv: 'assets/cv.pdf'`.

## Preview locally
ES modules don't load from `file://`, so serve the folder:
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Tests
```bash
npm test
```

## Publish free on GitHub Pages
1. Create a public repo named `<your-github-username>.github.io`.
2. Push these files to its `main` branch.
3. The site goes live at `https://<your-github-username>.github.io` within a minute or two.

## Files
| File | Purpose |
|---|---|
| `data.js` | All content |
| `render.js` | Turns content into HTML (tested) |
| `main.js` | Puts it on the page, theme toggle, scroll reveal |
| `spectro.js` | Live mel-spectrogram animation in the header |
| `style.css` | Look and feel, dark/light, mobile, print |
