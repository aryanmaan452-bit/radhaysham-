# RadheySham Cotton Wick pvt

Static website for RadheySham Cotton Wick pvt. Serve this directory with any static HTTP host. For a quick preview, unzip the complete folder and open `index.html`. To test live integrations, run `python3 -m http.server 8765` here and open http://localhost:8765/. There is no build step.

## Launch configuration

- Add approved product records in `config.js`. Each record takes a unique string `id`, a `name`, an `image` path, optional `packaging` and `specifications` text, and optional integer `pricePaise`. A product without a price supports inquiries only.
- Set `quoteEndpoint` to an HTTPS endpoint that accepts the quote form's JSON fields and returns `{"received":true}` after actually recording the request. Blank configuration enables local text download.
- Set `checkoutEndpoint` to an HTTPS endpoint that accepts JSON items with IDs and quantities and returns `{"checkoutUrl":"https://…"}`. Revalidate stock, quantities and pricing server-side and create the ordering session before returning the URL.
- Add approved business contact links as `{ label, href }` entries. Replace the provisional wordmark when the official logo is supplied.
- Add manufacturing stages and product imagery when verified. The current diya and cotton imagery is generated editorial art. No product listings or articles are included.

## Files

- `index.html` contains the page sections, quote form, and cart dialog.
- `styles.css` contains shared design tokens, themes, layouts and motion.
- `app.js` handles interactions, catalog rendering, cart persistence and HTTP integration.
- `config.js` holds public catalog and integration configuration. Keep credentials on the server.
- `assets/` holds compressed editorial imagery.
