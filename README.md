# Camera Optics Calculator

English · [简体中文](README.zh-CN.md) · [Open the calculator](https://fzzzhan.github.io/camera-selection/)

Estimate how much of a scene fits in the image, how many millimeters each pixel covers, and which distances appear acceptably sharp. You can also work backward from a target pixel size to find the maximum object distance.

Open [index.html](index.html) in a browser to run the calculator offline. No installation or server is required.

## Choose a model

| Model | When to use it | How it works |
| --- | --- | --- |
| **Focal length and pixel pitch** | Comparing lenses and sensors | Assumes an ideal thin lens and square pixels. Calculates all three field angles at the focus distance. |
| **Specified horizontal and vertical FOV** | You know the field angles for the active image area | Uses those angles to calculate coverage and average pixel size on each axis. Derives the diagonal angle. |

In FOV mode, use the resolution and angles for the same crop and working distance. A warning appears if either axis differs from the thin-lens pixel size by more than 1%. The calculation still uses your specified angles.

## Try the defaults

1. Select the focal length model. Keep the 4 mm lens at f/2.4, 1.55 μm pixel pitch and 4056 × 3040 resolution.
2. Keep the circle of confusion at 1 px (0.00155 mm). This is the acceptable blur diameter on the sensor. Switching units converts the value.
3. Enter **0.5 m** and click **Forward Calculation**.

| Output | Expected result |
| --- | --- |
| Field of view (width × height) | 0.7796 × 0.5843 m |
| Object-space pixel size (X × Y) | 0.1922 × 0.1922 mm/px |
| Near and far limits | 0.4483–0.5652 m |
| Hyperfocal distance | 4.3051 m |

For **Reverse Calculation**, enter **1 mm/px** as the target. The maximum distance is approximately **2.5846 m**. Both axes must meet the target, so the axis covering more millimeters per pixel sets the limit.

## Calculation notes

The formulas below use millimeters. Measure object distance `u` from the front principal plane. It must exceed focal length `f`. Let `p` be sensor pixel pitch, `N` the f-number and `c` the circle of confusion diameter.

- **Thin lens** — Object-space pixel size is `p × (u − f) / f`. Multiply by the pixel count on each axis to get coverage.
- **Specified FOV** — Coverage along each axis is `2u × tan(θ / 2)`, where θ is the full angle for that axis. Divide by the corresponding pixel count to get average pixel size.
- **Depth of field** — Both modes use `K = f² / (N × c)`. Hyperfocal distance is `K + f`. Near and far limits are `uK / (K + u − f)` and `uK / (K − u + f)`. At or beyond the hyperfocal distance, the far limit is infinite.

Pixel size describes sampling on the object plane. Actual measurement accuracy also depends on lens distortion, focus and calibration. Verify critical measurements with a known target at the intended working distance.

## Tests

With Node.js 20, run `node --test optics.test.cjs` from the repository root. The [tests](optics.test.cjs) cover depth-of-field boundaries, forward and reverse calculations, input validation and simulated page interactions.

## License

[MIT](LICENSE)
