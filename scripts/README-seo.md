# Search pages

Edit the shared shell in `index.html`, the URL and metadata rules in `seo.js`, or the source records in `verbs-new-database.js`. Run these commands from the site root with Node 18 or newer.

```sh
node scripts/build-site.cjs
node scripts/check-site.cjs
```

The build produces the compact browser database `verb-data.js`, refreshes metadata and common verb links in the homepage, renders the directory, individual verb pages, Essentials and Flashcards, and writes `sitemap.xml`. Keep the generated files with the site when publishing to GitHub Pages. The pages contain the tables in HTML before JavaScript runs. The interactive app uses the same source records.

Keep published paths stable when changing transliterations. For renamed or removed verbs, review the old directories and add redirects where appropriate. The generator does not delete old files.

For browser tests, serve the site from the project root using `python3 -m http.server 8765 --bind 127.0.0.1`. Run `node scripts/check-site-browser.cjs` with Chrome and Playwright installed. The browser test accepts SITE_URL and PLAYWRIGHT_MODULE overrides. Use HTTP to check address bar changes and browser history. Direct file previews do not support the same History API paths.
