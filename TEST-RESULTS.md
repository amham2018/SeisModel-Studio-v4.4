# v4.4 smoke-test results

Tested on 2026-12-02 using headless Chromium and Playwright with the exact HTML content loaded directly. Direct local and simulated HTTPS navigation were blocked by the test environment. No hosted deployment was verified.

| Check | Observed result |
|---|---|
| Startup | 241 traces, 4 parallel workers |
| 3D depth modeling | 11 × 5 traces, 661 samples/trace, finite amplitudes |
| Thread reproducibility | Exact element-wise equality between 1 and 5 workers |
| Ricker, Ormsby, Klauder | Each generated finite amplitudes and exact equality across thread counts with combined effects enabled |
| Gaussian derivative | Finite amplitudes in a small 2D test |
| 21 benchmark-inspired models | Each generated 3 traces with finite amplitudes |
| 5 custom structural styles | Each generated 3 traces with finite amplitudes |
| Live update | Changing random noise to 35 triggered automatic generation and changed amplitudes |
| Time-domain 3D | 9 traces, 2201 samples/trace, finite amplitudes; velocity export remained depth-domain |
| Slice navigation | Crossline, inline and time slice controls selected correct display and displayed current line/sample coordinates |
| SEG-Y | IEEE format code 5, 661 samples/trace, 162220 bytes each for seismic and velocity |
| Combined download | ZIP contained synthetic_depth.sgy, interval_velocity_depth.sgy and metadata.json; all member CRCs valid |
| Geometry | First trace headers matched in seismic and velocity; CDP X/Y raw 50000000/300000000, IL/XL 1000/2000 |
| Runtime | No uncaught page errors observed in completed smoke tests |

Not tested exhaustively: individual effects in isolation, all rendering palettes, cancellation under heavy load, large-volume stress/performance, all export formats, Windows browsers, external reference availability, Omega import or hosted GitHub Pages. Numerical fidelity to published datasets is not claimed. Classic ZIP size limitations apply. Tests used the existing v4.4 application without modifying its modeling code.
