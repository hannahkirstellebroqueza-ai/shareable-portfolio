# Mizuki — Art Commission Website

A responsive, dependency-free art commission website with editable service options, pricing, policies, and inquiry form. Sample artwork supports the commission offering; it is not presented as a client portfolio. The site uses plain HTML, CSS, JavaScript, and replaceable SVG placeholders.

## Run locally

Open `index.html` in a browser. For local server behavior, run a static HTTP server from this folder, such as:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Make it yours

- Replace the display name, biography, FAQ, and policy copy in `index.html`.
- Replace `[add price]` values and commission descriptions with your real rates.
- Swap the sample SVG artwork in `assets/portfolio/` for your own commission examples and update the image paths and alt text.
- The animated pixel companion in `index.html` is a hand-built pixel-art interpretation of the supplied character reference. Edit its inline SVG groups to change the design or pose.
- Update the social profile URLs and email address in `index.html`.
- Set `availability` in `js/script.js` to `"open"` or `"closed"` to update the visible availability labels.

## Commission form

The form validates required fields, email format, and optional reference files (PNG, JPG, or WEBP up to 8 MB). It does not send or store inquiries by default and says so after submission.

To receive real inquiries, configure `formEndpoint` in `js/script.js` with an HTTPS endpoint that accepts `multipart/form-data` and returns a successful HTTP status. Add server-side validation, spam protection, privacy disclosures, and secure handling of uploaded files on that service. The browser-side checks are for user experience and are not a security boundary.

## Notes

- No build step, framework, or third-party assets are required.
- Navigation, mobile menu, example filters, artwork lightbox, FAQ disclosures, form validation, and back-to-top control work in the browser.
- The reduced-motion preference is respected.
