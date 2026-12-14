# Showcase labs

The Focus lab and the Card lab from the Slash showcase, shown in the brand kit's Showcase section
(`/brand-kit/showcase/<lab>`). They're the showcase's own pages, not the app's code: each runs in a
sandboxed frame, and `app/brand-kit/files/[token]/[...path]/route.ts` serves this folder to it
through a signed link.

Copied from `slash-metacarbon`, branch `sam/slash-showcase`, at ba01c91: the two frames and only the
files they load, in the same folders, so their relative links work. Changed here:

- `assets/universe.css`, new: the labs' panels sit flush in the brand kit's main panel, settings on
  the right. Both frames load it after `lab.css`.
- `frames/20-focus-lab.html`: its scene images load with `crossOrigin = 'anonymous'`. In a sandboxed
  frame they're cross-origin, and without it the canvas they're drawn into couldn't go to the GPU.
- The two card designs are named Global (id `platinum`) and Slash (id `lines`): the labels in
  `DESIGNS` in `assets/metal.js`, and the stack's mix groups in `frames/20-focus-lab.html`. The ids
  and file names stay, so saved settings and the card art still match.
- The Focus lab has no Photo scene, and `assets/mockups/macbook-desk.jpg` isn't copied: the photo's
  license is unknown, so it can't go in a public repo. A saved Photo scene opens the Stack.

Both labs render with vgpu (WebGPU), which they load from jsDelivr, pinned at 0.6.0. A browser
without WebGPU shows the lab's own note. In the sandbox the labs can't keep their settings across a
reload; Copy still gives them as JSON.

To update, copy the changed files from the showcase branch again and keep the changes above.
