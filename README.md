# Vellmont Music

Next.js App Router, TypeScript and WebGL. The project is a standalone local copy. No keys, accounts, external asset hosts or Python setup are required to run it.

## Start

Use Node.js 22 or 24 with npm. Open a terminal inside this extracted folder and run

```sh
npm ci
npm run dev
```

Open http://localhost:3000 (or the port printed by Next.js). Use a local server so the browser can load the mesh.

## Edit

- `app/page.tsx` and `app/layout.tsx` contain the page, label copy and metadata.
- `components/Hero.tsx` contains the header, motion toggle and rotating emblem. Drag to turn, press the arrow keys with the emblem focused, or double-click to reset. Reduced-motion preferences are respected.
- `app/globals.css` sets the near-black background, gold accents and warm light footer. The color variables are at the top.
- `lib/catalog.ts` sets the artist, release and artwork. Set `releaseAt` to the release time with its UTC offset. For example, `2027-01-02T00:00:00-07:00` is midnight on January 2 in Phoenix. The listing and dialog show the Phoenix date and switch from “Releases” to “Released” automatically.
- `components/Logo.tsx` switches between the gold header and dark footer SVGs.
- `lib/emblem.ts` contains the WebGL renderer and gold shader. Edit the shader for metal color and the CSS variables for interface colors. `public/gold.webp` is a separate prerendered fallback for devices without WebGL.
- `public/` contains the fonts and licenses, logos, photos, cover artwork and prebuilt mesh.

## Optional mesh rebuild

Only needed when changing the silhouette. From the project root run `python -m pip install numpy scipy matplotlib` and `python tools/build-mesh.py`. This custom mesh generator expects the included SVG's absolute M, L, Q and C path structure, closed contours, and 72 by 60 viewBox. Keep a copy of your mesh before experimenting. The gold SVG and fallback image are independent assets.

## Production

Run `npm run typecheck`, `npm run build`, then `npm start`. No deployment credentials are included.
