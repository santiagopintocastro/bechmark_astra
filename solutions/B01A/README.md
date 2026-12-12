# Laptop on a desk

From the repository root, start the demo with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory solutions/B01A
```

Open [localhost:8000](http://127.0.0.1:8000/). Click the laptop or use the button with Enter or Space. A second click during travel reverses the motion. The lid stops at 110° and the display brightens as it opens. The demo honors the browser’s reduced-motion preference.

## Reuse

Import `laptop.js` as a browser module and put `<desk-laptop></desk-laptop>` inside a container with a defined height. Each instance owns its canvas. Call `element.setOpen(true)` or `element.setOpen(false)` and read `element.angle` in degrees. The chassis stays fixed while the lid, bezel and display share the same hinge transform.

## Verification

Run the geometry checks from the repository root with Node.js 22.7 or newer.

```sh
node solutions/B01A/verify.mjs
```

The check compares the closed lid footprint with the chassis dimensions and samples clearance above the keys at half-degree intervals. In a browser, start closed, reverse a partial opening, then open fully and close again. The keyboard and trackpad should stay stationary throughout.

Requires WebGL and JavaScript modules. All geometry and shading are procedural. The camera is fixed and the desk shadow approximates contact under the base.
