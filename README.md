# ECON 352x Study Site

A locked desk for the final: roadmap, slides, notes, problem sets, and search, in one static site.

[![Study site — password protected](https://img.shields.io/badge/study_site-password_protected-8f1d1d?style=for-the-badge)](https://dara-miao.github.io/econ-352x/)

**[Open the site](https://dara-miao.github.io/econ-352x/)** · password protected. The password is not stored in this repository.

## What's inside

| | |
| --- | --- |
| Roadmap | What the final covers, in study order |
| Topic slides | Page-by-page viewer for the lecture decks |
| Notes | Class notes, linked to the slides they cite |
| Problem sets | The problem sets, beside the decks |
| Search | Full-text search across notes and slides |

## How it works

The published site is static. Files are encrypted with AES-GCM, and the browser derives the key with PBKDF2. After you unlock, a service worker decrypts each fetch, so the slide viewer and search keep working. GitHub Pages deploys only `site-encrypted/`.

## Redeploying

Push to `main`. That push runs the Pages workflow.

The integration used here cannot rerun workflows. When nothing else changed and the deploy needs another try, an empty commit is enough:

```bash
git commit --allow-empty -m "Redeploy the site"
git push origin main
```
