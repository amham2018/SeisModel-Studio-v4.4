# SeisModel Studio

**[Launch SeisModel Studio v4.4 — Live website](https://amham2018.github.io/SeisModel-Studio-v4.4/)**

Browser-based 2D/3D convolutional synthetic seismic modeling and visualization.

Created by Ameur Hamdane · v4.4 · MIT License

## Run

Open `index.html` in a modern browser. The application is self-contained; no build, backend, external JavaScript libraries or numerical dataset downloads are needed for modeling. A browser must support Blob-backed Web Workers for parallel generation. Single-thread mode is available.

## Features

- 50 geological presets and custom structural styles; editable properties and reference links.
- Post-stack idealized seismic images in time or depth; physical survey geometry and rotated XY coordinates.
- Ricker, Ormsby, Klauder and Gaussian derivative wavelets.
- Adjustable attenuation, noise, multiples, ghosts, converted-wave and migration-artifact proxies, lateral amplitude imbalance and experimental SRAC/SCAD-style balancing.
- Live modeling, configurable CPU Web Workers, seismic and velocity palettes, zoom/pan and inline/crossline/time or depth slices.
- Seismic and interval velocity SEG-Y, combined ZIP, SU, RSF, raw samples, QC/geometry exports and saved projects.

## GitHub Pages

The application is published from `main` at [the live website](https://amham2018.github.io/SeisModel-Studio-v4.4/). Updates automatically trigger GitHub Pages deployment. The `.nojekyll` file bypasses Jekyll processing.

## Model assumptions and limitations

Built-in geological models are procedural analogues, not original benchmark grids. The convolutional engine does not perform actual wave-equation propagation or numerical migration. Noise, attenuation, and correction algorithms are approximations; SRAC/SCAD-style controls are not verified implementations of proprietary processing tools. The application imposes no fixed total sample memory cap, but browser allocation limits and SEG-Y Rev 1 restrictions apply. ZIP export uses conventional ZIP (not ZIP64); do not rely on combined ZIP for archives near or above 4 GiB. Use individual exports when practical. Large volumes and performance scaling have not been benchmarked. SEG-Y depth sampling is encoded using a millimetre convention; verify the importer and units in your seismic processing system. Time-domain seismic is paired with depth-domain interval velocity.

## References

Published model and dataset links appear in the application. See [SEG Open Data](https://wiki.seg.org/wiki/Open_data), [SEAM Open Data](https://seg.org/seam/open-data/), and [OpenFWI datasets](https://openfwi-lanl.github.io/docs/data.html). External benchmark datasets retain their own licenses.

### Expanded model library

The original 26 choices are retained. The 24 additions are grouped as follows:

- **Structural geology:** Horst and graben, Thrust and duplex, Angular unconformity, Flower structures.
- **Depositional environments:** Deltaic clinoforms, Turbidite channels and fans, Carbonate reefs, Mass transport deposits, Thin-bed wedge.
- **Complex overburden:** Complex salt canopy, Volcanic basalt and intrusions, Shallow gas complex, Complex karst system, Complex near surface.
- **Regional analogues:** Arabian Gulf, Red Sea, East Mediterranean, West Africa, Caspian Sea, Gulf of Mexico Shelf, Norwegian Sea, Algeria / Sahara, Canadian foothills, Permian Basin.

The new presets are original procedural approximations using stratigraphic interfaces and material contrasts; they are not imported benchmark grids or detailed field reconstructions. Several regional models reuse a structural family with different parameters. Unconformities, salt bodies and other complex geometries are simplified by the ordered-layer representation. Additional user-controlled geological bodies can be superimposed.

General geological context (not numerical model sources): [USGS Energy Resources](https://www.usgs.gov/programs/energy-resources-program), [USGS Coastal and Marine Hazards and Resources](https://www.usgs.gov/programs/coastal-and-marine-hazards-and-resources-program), [USGS Volcano Hazards](https://www.usgs.gov/programs/volcano-hazards-program), and [USGS Water Resources](https://www.usgs.gov/mission-areas/water-resources). Existing benchmark references are retained.

## License

MIT — Copyright (c) 2026 Ameur Hamdane. See `LICENSE`. The full license is also embedded in the HTML.

### Geological anomalies and earth properties

Choose **Seismic effects only**, **Geological bodies only**, or **Geological bodies + residual effects** in the Earth model tab. Feature strengths default to zero; new sessions default to geological bodies. Older project files without a mode retain seismic-only behavior.

- Diffractors: seeded inclusions with radius and relative Vp/density contrasts.
- Gas: low-velocity, low-density reservoir lenses and optional chimney height.
- Karst: seeded irregular cavities with selectable absolute Vp/density and collapse relief.
- Strong impedance: lenses with polarity, thickness and relative material contrasts.

The same piecewise material columns determine depth-domain Vp (m/s), density (g/cm3), impedance (MRayl), normal-incidence reflection coefficients and vertical two-way travel time. In the earth model viewer select a property; in Export select its individual SEG-Y file. The original seismic + velocity ZIP remains available. Overlapping bodies are applied in diffractor, gas, karst, impedance order. Contrasts are bounded to positive material properties; the absolute karst target saturates at 100% strength.

These are idealized convolutional bodies, not finite-difference, ray-tracing or full-wave simulations. Residual diffraction and scattering remain analytic proxies; gas shadow is an optional amplitude proxy, and extra gas time pull-down applies only to seismic-only mode. Sampling can miss bodies thinner than the export grid interval. Numerical and browser validation of these new features is pending.

### NumPy and Parquet exports

In Export & project, choose seismic, interval velocity, density or acoustic impedance and select NumPy (.npy) or Apache Parquet (.parquet). NumPy stores little-endian float32 arrays in C order, with shape `(nx, ns)` for 2D and `(ny, nx, ns)` for 3D (inline, crossline, sample). NumPy does not embed survey metadata; retain the project JSON or geometry CSV. Parquet stores one row per sample with inline, crossline, X/Y metres, zero-based sample index, depth metres or time seconds, and the selected float32 property. File metadata includes geometry, dimensions and units. Parquet uses uncompressed PLAIN pages and can require substantially more memory and disk space than NPY or SEG-Y. The writers are self-contained; independent reader and browser validation are pending.
