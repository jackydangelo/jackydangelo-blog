# Sito personale

Sito statico con Eleventy, pubblicato su GitHub Pages.

- `src/` contiene tutto il sito. Le note (blog, essay, home, about, guest post, progetti) sono file Markdown con `title` e, per blog ed essay, `date`.
- `draft: true` nel frontmatter tiene una nota fuori dal sito pubblicato.
- `src/_data/site.js` contiene titolo, indirizzo e voci del menu (compreso il link alla newsletter).
- `npm start` per provarlo in locale, `npm run build` per generare `_site/`.
- A ogni push su `main`, GitHub Actions costruisce e pubblica il sito.
