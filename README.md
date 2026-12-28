# Portfolio

**Live:** [ahmad-aziz-web-portfolio.vercel.app](https://ahmad-aziz-web-portfolio.vercel.app)

My projects, shown on a household switchboard. Flip the main switch to cut the power and see which ones keep working without a connection.

Plain HTML, CSS and JavaScript, with no build step. To run it:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

To add a project, copy a `<li class="project">` in `index.html` and add its switch to the `rockers` list. Give both the class `needs-power` if the project stops without a connection, and update the count in `outage-bar`.

Fonts are in `assets/fonts` with their licences: Changa, Atkinson Hyperlegible Next and Noto Nastaliq Urdu.
