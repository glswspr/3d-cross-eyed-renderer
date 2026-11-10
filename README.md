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
| `01-fusion.html` | warm-up | Two panels, a bead column and a ball in a ring. Drag anywhere to widen the pitch until the pair locks; arrows nudge it; six presets below. |
| `02-calibration.html` | measure | Pixels per millimetre, viewing distance and eye separation, measured against a 100 mm bar. Stores them in `localStorage`. |
| `03-scene.html` | the test | A room rendered twice, off-axis, into a pair, with the arithmetic on screen. |
| `04-text.html` | the limit | A page with a floating card. Type is the hardest thing to fuse: a glyph half a pixel out turns to mush where a shape survives. |

## The arithmetic, in one place

`stereo.js` owns this. Every page imports it, so no two pages can disagree about it.

A pair sits on the glass with its two images `pitch` millimetres apart. The viewer's eyes are
`eye` millimetres apart, `distance` millimetres from the glass. One more length describes a point
in the picture: `near`, how many millimetres its two images sit *closer together* than the pitch.
`near > 0` is in front of the plane, `near < 0` behind it.

```
crossed    depth = D E / (S + near + E)
parallel   depth = D E / (E − S + near)
```

Both follow from where two sight lines meet, and both give the same answer at `near = 0`: the plane
the pair was built to fuse at. The inverse sets a pitch for a wanted crossing: `S = E (D/d − 1)`.

An **off-axis** pair — two cameras `b` apart, frustums sheared so the convergence plane lands on the
same pixel in both — turns the scene into that number directly:

```
near = f b (1/z − 1/P)            millimetres of glass
```

with `f` the panel's focal length and `P` the depth of zero disparity.

The walls are asymmetric, and that is the whole difficulty:

```
crossed    in front: near < DE/nearMm − S − E      behind: near > −(S + E)
parallel   in front: near < DE/nearMm − E + S      behind: near > S − E
```

A pitch of 65 mm with 65 mm eyes therefore leaves 26 mm of room in front and 130 mm behind when
crossed — and no room behind at all when parallel. Crossing your eyes buys depth *behind* the
screen and costs you all of it in front; relaxing them does the opposite.

Shear, never toe-in. Two cameras rotated toward each other leave the images mismatched in height
near their edges, and eyes refuse that. `03-scene.html` verifies the shear with `?probe=1`: it
projects the convergence plane through both matrices and prints the residual in millimetres. It
reads `0.00000 mm`.

## What the prototypes say so far

Measured on a 3.64 px/mm monitor at 600 mm, 65 mm eye separation.

- A 65 mm pitch puts the crossing at 300 mm, which is close but is simply what crossing your eyes
  on a monitor means. Widening the pair crosses it nearer still, so image size and eye strain trade
  directly against each other.
- At 1× eye separation the room in `03` shows almost no depth. The baseline multiplier is what makes
  depth visible, and it is the same trade television made: widen the baseline, exaggerate the depth,
  shrink the apparent scale. At 3× the near crate breaks in front of the glass convincingly.
- Crossed viewing gives 26 mm of near room and 130 mm of far room at a 65 mm pitch; parallel viewing
  gives the reverse and none of the far at the same pitch. A pitch of 40 mm, which is what parallel
  actually needs, relaxes the eyes to 1560 mm and leaves 131 mm in front and 25 mm behind. Neither
  mode is "better"; they are the two halves of one budget, and switching modes has to change the
  pitch, not just the eye order.
- **Sitting back buys image size.** The pitch that crosses at a comfortable distance scales with the
  viewing distance, so at 1200 mm instead of 600 mm a 130 mm pair still crosses at 400 mm and carries
  117 mm of near room. If the pair looks too small to fuse, the answer is to move back and recalibrate,
  not to shrink the picture.
- `04` shows why text is the limit: a card can float, but its type stops resolving before its edges
  do. Anything with small type has to sit at or near zero disparity.

## Where this could go next

The interesting unknowns, in the order they would teach the most:

1. A **depth budget overlay** on `03` — tint each object by how much of the budget it spends, so a
   scene can be judged rather than measured by hand.
2. **Animated fusion aids**: a shared, slowly moving feature outside both panels is the standard
   trick for helping a first-timer lock on. Cheap to add and directly tests usability.
3. **A pair from a real camera pair** rather than a render, to see whether the same numbers hold on
   photographic content, where mismatched exposure and focus defeat fusion in ways geometry cannot
   predict.

## Conventions

- No caching: the server sends `cache-control: no-store` on every response, because a pair is
  judged by eye and a stale frame is indistinguishable from a wrong one.
- Each page prints its own numbers. A number that cannot be checked against the picture is not
  allowed on screen.