# 3D models in the desktop hero

The desktop home page opens with a scroll tour of three pieces on a display
stand. They are decorative mood pieces, not Navyara products, and the captions
never describe them as products.

| File in `public/models/` | What it is | Source | Licence |
|---|---|---|---|
| `bust.glb` | Bead chain on a display bust and round stand | CGTrader, "Nacklace02_Hologram" (OBJ) | Royalty Free (confirmed 2026-12-12) |
| `ring.glb` | Gardenia ring: filigree band, oval centre stone, marquise and pear side stones | CGTrader, "Gardenia Ring" (Rhino 3DM) | Royalty Free (confirmed 2026-12-12) |
| `bangle.glb` | Paisley bangle | CGTrader, "SDBR16" (JewelCAD, used via its STL export) | Royalty Free (confirmed 2026-12-12) |

All three were confirmed as CGTrader **Royalty Free**, which allows commercial
use. When adding or replacing a model, check its page first: "Editorial"
licences can't be used for a business. Files served from `/models` can be
downloaded by visitors, so the licence must allow use in a website.

## How the files were prepared

- Converted to glTF binary, simplified (about 45-55k triangles per piece) and
  compressed with meshopt. The browser decodes them with WebAssembly, which is
  why the CSP allows `'wasm-unsafe-eval'` (JavaScript `eval` stays blocked).
- Each file keeps separate material slots (`gold`, `gem`, `bust`, `base`).
  The site replaces them with its own finishes in
  `src/components/hero3d/jewelScene.ts`: champagne gold, diamond, ivory velvet
  with a linen weave, sage stand.
- Clean-ups: the ring file had a stray duplicate set of 38 stones floating
  above it (Rhino layer "User Layer 28", dropped); the bust had a duplicate
  panel that flickered as a dashed line (dropped); the floor plane was removed.
- The earring file from the same batch had a damaged, stepped surface and is
  not used.

## Who sees it

Only screens 1024px and wider, with motion allowed and WebGL available.
Phones, tablets and reduced-motion visitors get the drawn hero and download
no 3D code or models. If WebGL fails, the drawn flat-lay shows instead.

## Phone video

Phones, tablets and reduced-motion visitors see `public/hero/tour.mp4` (12 s loop at 60 fps, 720x900, H.264, about 1 MB), with `public/hero/tour-poster.webp` as its first frame. It's rendered frame by frame from the same scene, camera path and lighting as the desktop tour, so the two always match. Re-render both whenever the models or lighting change. Reduced-motion and Save-Data visitors get the poster only.

Capable devices (no reduced motion or data saver, 4G-class connection, 4 GB+ memory, WebGL2) get the live scene instead (`src/components/hero3d/PhoneLive.tsx`):

- **Phones (under 768 px): scroll tour.** The arch pins in the middle of the screen while the camera moves from piece to piece as you scroll, with the same captions as desktop. It uses the light scene (`lite`: no glow pass, see-through gems at half resolution, smaller shadows). The poster shows while it loads.
- **Tablets: live loop.** Upgrades the playing video to the live scene on the video's clock.

Either way, if the scene isn't ready within 8 s, or runs below 45 fps, it first drops to a lower resolution and then, if still slow, hands over to the looping video. A phone that falls back mid-tour keeps the arch exactly where it was on screen. Add `?debug3d` to the address to log the decisions and frame rate to the console. On the local dev server only, `?force3d` keeps the scene however slow the test browser is.
