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

The site is hosted on Netlify and connected to this repository. Every push to `main` deploys to production, and every pull request gets its own deploy preview link.

To set it up again in a new Netlify site:

1. In Netlify, choose **Add new site → Import an existing project → GitHub**, then pick this repository.
2. Leave the build settings as Netlify fills them in. `netlify.toml` already sets the build command and the `dist` publish directory.
3. Choose **Deploy**.

`netlify.toml` does two things:

- The build copies only the site files into `dist/`, so the brief and this README are never published. If you add a new top-level file or folder that the site needs, add it to the `cp` list in the build command.
- It adds a `noindex` header to every page, because this is a concept prototype.

After changing `css/style.css` or the JS files, bump the `?v=` number on their links in both HTML files. Browsers then fetch the new files instead of a cached copy.
