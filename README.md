# Rosso Espresso: concept prototype

A static two-page site for Rosso Espresso, 89 St Georges Terrace, Perth. There's no build step and nothing to install.

- `index.html`: Home: loyalty card, drink switcher, full menu, visit details
- `fidelite.html`: the loyalty card demo (data stays in the browser's localStorage)
- `css/style.css`: all styles
- `js/data.js`: every price, the opening hours and WA public holidays. Edit prices here only.
- `js/main.js`: all behaviour
- `PROJECT (2).md`: the original brief (kept in the repo, not deployed)

## Run it locally

```
python -m http.server 8765
```

Then open http://localhost:8765/.

## Deploy

The site is hosted on Vercel and connected to this repository:

- Every push to `main` deploys to production.
- Every other branch or pull request gets its own preview URL.

To set it up again in a new Vercel project:

1. In Vercel, choose **Add New → Project**, then import this repository.
2. Set **Framework Preset** to **Other**. Leave the build command and output directory empty, and leave the root directory as `./`.
3. Choose **Deploy**.

`vercel.json` adds a `noindex` header to every page, because this is a concept prototype. `.vercelignore` keeps the Markdown files off the live site.

After changing `css/style.css` or the JS files, bump the `?v=` number on their links in both HTML files. Browsers then fetch the new files instead of a cached copy.
