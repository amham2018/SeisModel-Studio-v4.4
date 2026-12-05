# CI verification — December 5, 2026

## Run #4
[GitHub Actions run](https://github.com/amham2018/SeisModel-Studio-v4.4/actions/runs/47534608748), commit 1d90cde2f6960d6540b00eeaa1ec778c809bcf3c, job 145719144882: failure.

Observed job logs confirm Phase 1 focused checks, all 126 Phase 2 checks, and five memory checks passed under Node 22.23.5. Playwright npm installation succeeded. Chromium dependency installation failed because ubuntu-latest resolved to Ubuntu 26.04, unsupported by Playwright 1.51.1. Python reader installation, browser regression and independent export checks were skipped; no output artifacts were produced.

## Correction
Commit 0ca904ab3d1f2ff775bab28ed842170a4ac5846c pins the runner to ubuntu-24.04. Application code and main are unchanged. A successful post-fix run is required before claiming browser, SEG-Y, NumPy, or Parquet validation. No test was disabled or marked optional.
