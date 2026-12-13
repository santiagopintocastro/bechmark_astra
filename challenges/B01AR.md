# B01A-R — Reference-driven laptop animation
This is a new, harder variant of B01A, not a rerun under identical conditions.

Use the supplied laptop PNG as the sole visual reference. The reference depicts a partly open dark graphite laptop, viewed from the rear in a shallow three-quarter perspective, with a distinctive asymmetric cyan-to-purple angular logo. The exact reference opening angle is approximate; do not assume that the photographed pose is the animation endpoint.

Build a small browser demo with a fixed rear three-quarter camera matching the reference. The laptop starts fully closed (0 degrees between lid and base), opens smoothly to exactly 110 degrees when clicked, and closes again on another click. Reversal during motion must be smooth. Keep the base, camera and hinge axis fixed.

Reproduce the supplied object's proportions, graphite finish, chamfered edges, two hinge blocks, visible side ports and logo. The same logo must stay attached to the exterior lid surface at all angles, retaining its exact design, colors, orientation and relative placement. Its screen-space projection should change naturally with perspective, never independently slide, stretch, mirror, disappear or become a generic letter. Deriving a rectified texture or vector contour from the input image is allowed. No new AI images, external models, videos, prerendered frames or external runtime assets.

Use genuine 3D geometry or mathematically correct projective geometry, not a 2D squash/stretch or crossfade between still images. The screen and keyboard may be reconstructed from reasonable assumptions where hidden by the reference; never rotate the camera to reveal the screen. Avoid clipping, gaps, sliding parts and inconsistent shadows. The closed pose must fit physically; inspect the reference-like intermediate pose and the fully open pose.

Deliver a standalone reusable component with a minimal demo, launch instructions and basic validation in solutions/B01AR/. The untouched input image is already copied there as laptop.png. Keep it unchanged. No unrelated scene, backend or unnecessary dependencies. Target 8 minutes. The operator commits/pushes after the measured run; candidates must not commit, push or merge.
