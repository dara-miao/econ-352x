# ECON 352X final desk

Personal study site for USC Marshall ECON 352X, Macroeconomics for Business, Fall 2026 (Prof. Fatemeh Ibrahimi Nazarian). Final exam: Tuesday, December 15, 2026, 11:00 a.m.–1:00 p.m. Pacific.

This is copyrighted course material for one student’s own studying. Do not publish it or put it on a public host.

## What’s in it

- A roadmap ordered for the final: business cycles and AD–AS, then money, the Fed, the multiplier, monetary policy, fiscal policy, and foreign exchange. Topics 1–7 stay in a background section.
- The December 3 final-class hints, tagged on the roadmap.
- Lecture notes, dated and searchable.
- A formula sheet drawn only from those notes, with a checklist saved in the browser.
- Full-text search (MiniSearch) at note-section level, and at PDF page level once the slide files are present.
- An inline PDF viewer with page links such as `#topic13/p36`.

## Run it

```bash
npm install
npm run build
npm start
```

`npm start` rebuilds and serves the site at [http://127.0.0.1:43123](http://127.0.0.1:43123).

Opening `dist/index.html` directly from the filesystem will not load the PDF.js worker reliably. Use the serve script:

```bash
npm run serve
```

## Add the slide decks and problem sets

Put the original uploads in `incoming/` (or leave them in `/agent/uploads` on the machine that builds the site) and run `npm run build` again. PDFs are copied and indexed page by page. Image-only pages are OCR’d with Tesseract. PowerPoint files are converted to PDF with LibreOffice and the originals stay downloadable.

The build prints any expected filename that is still missing.
