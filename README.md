# Manikanta Floral Atelier

[Visit the demo](https://manikanta-floral-atelier.vercel.app)

A wedding florist website for Manikanta Flower Decoration in Hyderabad. Visitors can browse floral concepts, rotate and customise a 3D bouquet, save ideas on their device and prepare a dated WhatsApp enquiry. They review and send the message in WhatsApp.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The build type-checks the app and creates a static site in `dist/`. For Vercel, select the Vite preset and use `npm run build` with output directory `dist`. The site runs without API keys or a backend.

## Project guide

- `src/main.tsx` contains the React interface, saved designs, gallery and enquiry form.
- `src/data.ts` holds contact details, occasions, colours and gallery content.
- `src/garden.ts` and `src/Sculpture.tsx` draw the interactive flowers with Three.js and provide a fallback for devices without WebGL.
- `src/Identity.tsx`, `src/style.css` and `src/screens.css` define the wordmark and responsive layout.
- `public/media/` contains the AI-generated floral concepts and the finished 32-second film with its original instrumental score.

## Optional film rebuild

The website already includes the finished film. To render a new copy, install Python 3, NumPy and FFmpeg with libx264 support. Put FFmpeg on your PATH and run

```sh
python -m pip install numpy
python tools/render.py
```

The script synthesises the score with `tools/score.py` and applies the scene transitions in `tools/atelier-video.txt`. Review `atelier-render.mp4` before replacing `public/media/atelier.mp4`.
