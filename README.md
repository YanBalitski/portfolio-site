# Yan Balitski — portfolio

Static site: HTML, CSS and a little JavaScript, no build step.

| File | Page |
| --- | --- |
| `index.html` | Home |
| `about.html` | About |
| `case.html` | Case study |
| `404.html` | Not found |

- `loader.js` — the loader shown before a page opens and between pages. The phrases are listed at the top.
- `top.js` — keeps the "To the top" button at the bottom of the screen once the menu is out of view.
- `squircle.js` — Figma-style 100% corner smoothing.

## Images

Photos and covers are not in the repository yet. Run `sh download-assets.sh` and commit `assets/`.
The Figma links in the script expire around 4 January 2027.

## Run locally

```sh
python3 -m http.server 8000
```

`404.html` uses root-relative paths, so the site is expected to live at the root of a domain.
