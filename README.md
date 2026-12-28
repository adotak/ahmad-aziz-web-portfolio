# Portfolio

**Live:** [ahmad-aziz-web-portfolio.vercel.app](https://ahmad-aziz-web-portfolio.vercel.app)

My projects, flown as kites over Peshawar. Tap a kite to open its project, or drag it around. Scrolling takes you from morning to night, down to whoever is holding the string.

Plain HTML, CSS and JavaScript, with no framework or build step. To run it:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

**How it works**

- The kites are springs, pushed by a little wind and by your pointer (`app.js`).
- The sun, the string and the lit windows follow the scroll with CSS scroll-driven animations.
- A kite flies into its card with the View Transitions API.
- Older browsers and people who prefer reduced motion get the same page without the movement.

**To add a project:** add its kite as a `<symbol>`, a link in the `kites` list and an entry under `projects` in `index.html`. All three share one id.

Fonts are in `assets/fonts` with their licences: Rakkas, Figtree and Noto Nastaliq Urdu.
