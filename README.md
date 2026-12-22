# 2D Stress & Strain Rosette Analyzer

Interactive web app for plane-stress transformation, Mohr's circle,
rotated stress element, and strain-rosette analysis (rectangular & delta).

## Live Demo
https://kolkemboi.github.io/stress-rosette-analyzer/

## Features
1. **2D Stress Analysis** — principal stresses & directions, max in-plane
   shear, plane-stress transformation, animated Mohr's circle + rotated element.
2. **Strain Rosette** — rectangular (0/45/90) and delta (0/60/120) rosettes,
   solves for εx, εy, γxy, principal strains, and plane-stress elastic
   stresses (Hooke's law with E, ν).
3. **Validation** — built-in hand-checked cases (see `VALIDATION.md`).

## Equations

### Stress transformation
σx' = σx cos²θ + σy sin²θ + 2 τxy sinθ cosθ
σy' = σx sin²θ + σy cos²θ − 2 τxy sinθ cosθ
τx'y' = −(σx − σy) sinθ cosθ + τxy (cos²θ − sin²θ)

### Principal stress & max shear
avg = (σx+σy)/2,  R = √[((σx−σy)/2)² + τxy²]
σ₁,₂ = avg ± R,  τmax = R,  tan(2θp) = 2τxy/(σx−σy)

### Strain rosette
ε(θ) = εx cos²θ + εy sin²θ + γxy sinθ cosθ
Rectangular:  εx = εa,  εy = εc,  γxy = 2εb − εa − εc
Delta:        εx = εa,  εy = [2(εb+εc) − εa]/3,
              γxy = 2(εb − εc)/√3

### Principal strain
avg = (εx+εy)/2,  Rε = ½√[(εx−εy)² + γxy²]
ε₁,₂ = avg ± Rε,   tan(2θp) = γxy / (εx − εy)

### Plane-stress isotropic elasticity
σx = E/(1−ν²) (εx + ν εy)
σy = E/(1−ν²) (εy + ν εx)
τxy = G γxy,  G = E/[2(1+ν)]

## Sign conventions
- Normal stresses positive in tension.
- τxy positive when the shear on the +x face points toward +y.
- θ measured counter-clockwise from +x.
- Mohr's circle plots σ on horizontal (compression to the left) and τ
  downward on the vertical axis (textbook convention; our canvas maps
  τ with **+τ up** and plots point A as (σx, −τxy) so 2θ rotation is CCW).
- Engineering shear strain γ = 2ε_xy (not tensor shear).

## Assumptions
- Plane stress (σz = τxz = τyz = 0) for the elasticity step.
- Isotropic, linear-elastic material.
- Small strains.
- In-plane only; no out-of-plane (σz / εz) output.

## Validation
See `VALIDATION.md` and the **Validation** tab in the app.

## Deployment
1. Push repo to GitHub.
2. Settings → Pages → Branch: `main` / root.
3. App is served at `https://<user>.github.io/<repo>/`.

## License
MIT.
