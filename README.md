# SeisModel Studio

**[Launch SeisModel Studio v4.4 — Live website](https://amham2018.github.io/SeisModel-Studio-v4.4/)**

Browser-based 2D/3D convolutional synthetic seismic modeling and visualization.

Created by Ameur Hamdane · v4.4 · MIT License

## Run

Open `index.html` in a modern browser. The application is self-contained; no build, backend, external JavaScript libraries or numerical dataset downloads are needed for modeling. A browser must support Blob-backed Web Workers for parallel generation. Single-thread mode is available.

## Features

- 26 geological presets and custom structural styles; editable properties and reference links.
- Post-stack idealized seismic images in time or depth; physical survey geometry and rotated XY coordinates.
- Ricker, Ormsby, Klauder and Gaussian derivative wavelets.
- Adjustable attenuation, noise, multiples, ghosts, converted-wave and migration-artifact proxies, lateral amplitude imbalance and experimental SRAC/SCAD-style balancing.
- Live modeling, configurable CPU Web Workers, seismic and velocity palettes, zoom/pan and inline/crossline/time or depth slices.
- Seismic and interval velocity SEG-Y, combined ZIP, SU, RSF, raw samples, QC/geometry exports and saved projects.

## GitHub Pages

Upload the contents of this package to a public repository named `SeisModel-Studio`. Set Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save. The expected project URL after successful publication is `https://amham2018.github.io/SeisModel-Studio/`. The `.nojekyll` file bypasses Jekyll processing. Do not upload the ZIP itself as the website.

## Model assumptions and limitations

Built-in geological models are procedural analogues, not original benchmark grids. The convolutional engine does not perform actual wave-equation propagation or numerical migration. Noise, attenuation, and correction algorithms are approximations; SRAC/SCAD-style controls are not verified implementations of proprietary processing tools. The application imposes no fixed total sample memory cap, but browser allocation limits and SEG-Y Rev 1 restrictions apply. ZIP export uses conventional ZIP (not ZIP64); do not rely on combined ZIP for archives near or above 4 GiB. Use individual exports when practical. Large volumes and performance scaling have not been benchmarked. SEG-Y depth sampling is encoded using a millimetre convention; verify the importer and units in your seismic processing system. Time-domain seismic is paired with depth-domain interval velocity.

## References

Published model and dataset links appear in the application. See [SEG Open Data](https://wiki.seg.org/wiki/Open_data), [SEAM Open Data](https://seg.org/seam/open-data/), and [OpenFWI datasets](https://openfwi-lanl.github.io/docs/data.html). External benchmark datasets retain their own licenses.

## License

MIT — Copyright (c) 2026 Ameur Hamdane. See `LICENSE`. The full license is also embedded in the HTML.

### Geological anomaly effects

- Seeded residual diffraction hyperbolas with strength, count and lateral radius.
- Gas bright spots, amplitude shadows and time pull-down, with configurable body radius and thickness.
- Karst collapse and irregular scattering proxies with count, radius and relief.
- Strong impedance beds with selectable polarity, thickness and lateral extent.
- Shared relative feature depth and gas/impedance body center controls.

These are seismic-only convolutional approximations, not changes to the exported interval velocity model or full-wave simulations. Gas pull-down applies in time output; depth output retains the underlying reflector depths.
