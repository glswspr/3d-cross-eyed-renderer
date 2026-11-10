# Free viewing

Prototypes for looking at a stereo pair without glasses: cross the eyes (or relax them) until the
two images lock, and a third dimension appears between them.

Everything here is one static page and one tiny server. No build step, no framework.

```
node serve.mjs 8100        then open http://localhost:8100
```

## What is in here

| | | |
|---|---|---|
| `01-fusion.html` | warm-up | Two panels, a bead column and a ball in a ring. Drag to widen the pitch until the pair locks; five preset pitches to work up through. |
| `02-calibration.html` | measure | Pixels per millimetre, viewing distance and eye separation, measured against a 100 mm bar. Stores them in `localStorage`. |
| `03-scene.html` | the test | A room rendered twice, off-axis, into a pair, with the arithmetic on screen. |
| `04-text.html` | the limit | A page with a floating card. Type is the hardest thing to fuse: a glyph half a pixel out turns to mush where a shape survives. |

## The arithmetic, in one place

A pair on the glass is described by three lengths: the pitch `S` between corresponding points, the
viewer's eye separation `E`, and the distance `D` to the screen.

The eyes must cross where the pitch puts them, and that is the whole of the difficulty:

```
crossed    d = D E / (S + E)      inward, in front of the glass
parallel   d = D E / (E − S)      relaxed, behind it, and never once S ≥ E
```

The inverse is what sets a pitch for a wanted crossing distance: `S = E (D/d − 1)`.

An **off-axis** pair — two cameras `b` apart, frustums sheared so the convergence plane lands on the
same pixel in both — separates a point at depth `z` by

```
sep = f b (1/z − 1/P)             millimetres of glass
```

with `f` the panel's focal length in millimetres and `P` the depth of zero separation. That point
then appears at `E D / (sep + S + E)`.

Two walls follow, and they are the reason free viewing is fussy:

- **Far.** `sep` may not fall below `−S`, or the eyes must turn outward past parallel. A small
  pitch therefore has almost no far room however deep the scene is.
- **Near.** The eyes cannot cross nearer than about 250 mm without strain, which caps how much
  `sep` may spend.

Shear, never toe-in. Two cameras rotated toward each other leave the images mismatched in height
near their edges, and eyes refuse that. `03-scene.html` verifies the shear with `?probe=1`: it
projects the convergence plane through both matrices and prints the residual in millimetres. It
reads `0.00000 mm`.

## What the prototypes say so far

- A pitch of about 65 mm on a 600 mm viewing distance puts the crossing at 300 mm — close, but that
  is the nature of crossing your eyes on a monitor. A wider image means a wider pitch and a nearer
  crossing, so image size and eye strain trade directly against each other.
- At 1× eye separation the room in `03` shows very little depth. The baseline multiplier is what
  makes it visible, and it is exactly the same trade television made: widen the baseline, exaggerate
  the depth, shrink the apparent scale.
- Parallel viewing is bounded hard: the pitch must stay under the interocular distance, which makes
  the images small, and any point behind the plane goes wall-eyed.

## Conventions

- No caching: the server sends `cache-control: no-store` on every response, because a pair is
  judged by eye and a stale frame is indistinguishable from a wrong one.
- Each page prints its own numbers. A number that cannot be checked against the picture is not
  allowed on screen.