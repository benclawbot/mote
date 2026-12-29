# Experimental integrated graphics profile

This independent graphics experiment retains Mote's original MIT-licensed renderer.
It is not a new renderer for a game and has not been hardware-qualified on a Radeon 780M or Intel iGPU.

## Try it on desktop

Use Node 24, run `npm ci` and `npm run dev`, then open
`http://localhost:5200/?profile=integrated` in a compatible browser.
Use `?profile=desktop` to restore the unrestricted profile. The quality panel
offers both switches. An adapter with a reported buffer ceiling under 0.75 GiB
chooses the conservative profile by default; buffer limits are not a measurement
of VRAM or proof of integrated graphics. The explicit URL wins.

## Initial resource budgets

| Parameter | Desktop baseline | Integrated default |
|---|---:|---:|
| Terrain store multiplier | 2.0 | 0.5 |
| Max terrain construction families/frame | 384 | 96 |
| Minimum construction allowance while detail is pending | 6 ms | 2 ms |
| Initial render lines at 1080p output | 1080 | 720 |
| Initial ground detail | 100% | 65% |
| Output canvas | native | at most 1920 × 1080, aspect preserved |

The scalable terrain pools are 75% smaller by count (fixed allocations and
render textures are not reduced by the same percentage); 720p shades 55.6%
fewer internal pixels than 1080p. These are resource-request comparisons, not
measured memory usage or FPS. The profile's target is stable frame delivery.
It uses the upstream adaptive resolution controller with a 50–77% range and
starts at two thirds. It does not dynamically coarsen terrain with frame load.
Shadows, procedural terrain, spatial blending and temporal reconstruction stay
enabled by default. Explicit quality controls remain available, and quality
settings are stored separately per profile.

The adapter must still support Mote's original WebGPU features (subgroups,
texture-formats-tier1 and float32-filterable) with 25 KiB workgroup storage.
The existing 32-bit atomics pathway remains available. This change does not
bypass shader feature requirements; older iGPUs lacking them need a separate
shader redesign or fallback renderer.

## Verification

- `node --test tests/integrated-profile.test.ts`: profile selection, allocation
  bounds, output dimensions, adaptive resolution response, construction cap,
  and independent saved quality settings.
- `npm run build`: TypeScript and production bundling.
- Real WebGPU execution and frame measurements pending. The cloud browser
  did not expose a WebGPU adapter. Do not claim 60 FPS or compatibility on a
  physical iGPU on the strength of these CPU checks.

For physical acceptance, compare the same scene and display size with the two
profiles. Record GPU feature support, startup completion, memory pressure,
median/p95/p99 frame time, errors, and actual captured pictures. Check that
lower construction throughput does not cause visible holes or prolonged
low-detail views. Keep full desktop as a baseline and do not enable this in
another application until measured and reviewed.
