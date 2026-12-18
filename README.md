# Ferrari 2026

A scroll-driven fan page about the Ferrari SF-26 and its two drivers. Leclerc's and Hamilton's cars are welded together
along one red line, and the flat picture then turns into a real 3D car you can spin, tilt and zoom.

The purpose of this project is to test what the [scroll-craft](https://github.com/nateherkai/scroll-craft) skill can do
with scroll animation.

[![Scrolling through the site, at double speed](doc/f1-promo.gif)](doc/f1-promo.mp4)

[Watch the full-quality recording (MP4, 46 s)](doc/f1-promo.mp4)

## Run it

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # local site with instant reload
npm run build    # production build in dist/
npm run preview  # serve that build
npm run check    # oxlint and oxfmt
npm test         # unit tests, plus browser tests in your installed Chrome
```

To publish, upload the contents of `dist/`. It works from any folder.

## How it is built

Vite, plain JavaScript modules and CSS, with three.js for the car.

- `src/scenes/` one file per act, plus the start-light loader, the red line and the backdrop
- `src/car/` the 3D car, its camera path, and what the visitor does to it
- `src/styles/` one stylesheet per scene
- `src/scrollcraft.js` the scroll engine, used unmodified

It respects reduced motion, works from the keyboard, and shows a still image where WebGL is not available.

## Credits

- **Scroll engine and design process:** the [scroll-craft](https://github.com/nateherkai/scroll-craft) skill for Claude
  Code by Nate Herk, MIT. Licence text in `src/scrollcraft.LICENSE.txt`.
- **3D model:** [2026 Ferrari SF-26](https://sketchfab.com/3d-models/2026-ferrari-sf-26-e5ca6cecdc42449283f4bed27360f2a7)
  by [Dave Love SketchFab](https://sketchfab.com/Tyler_Dave), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Compressed, with new materials and lighting and edited number and name markings.
- **Typefaces:** Big Shoulders Display and Geist, SIL Open Font License 1.1.
- **3D rendering:** [three.js](https://threejs.org), MIT.

## Copyright

This is an unofficial, non-commercial fan project. It is not affiliated with or endorsed by Scuderia Ferrari HP, Ferrari
S.p.A., Formula 1, the drivers or any sponsor.

The photographs, signatures, names, logos and liveries in `src/assets` belong to their owners and are **not** covered by
any licence here. The driver portraits come from formula1.com, whose terms allow personal use only. Replace them, or get
permission, before publishing this site or reusing it.
