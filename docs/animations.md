# Portfolio V2 Motion Guidelines

## Purpose

Motion reinforces identity, hierarchy, and state. Portfolio V2 spends its
motion budget in three places: the hero name, project disclosure, and the
home/contact route transition.

## Kinetic name

- Space Grotesk Variable changes its `wght` axis by character.
- A restrained horizontal scale recreates the source animation's width pressure
  because Space Grotesk does not provide a variable width axis.
- Entry begins near `wght 350` and settles at `wght 650`, matching the section
  heading weight.
- Fine-pointer proximity may move characters within `wght 500-700` and
  `scaleX(0.88-1.16)`.
- Character positions are measured after font load and resize, never on every
  animation frame.
- Pointer tracking is active only while the name is engaged.
- Animation stops when the hero leaves the viewport, the page becomes hidden,
  or the window loses focus.
- Coarse pointers receive the settled static state.

### Gravity mode (experiment)

Five quick clicks, taps or keyboard activations on the name load Matter.js and
drop the letters into a temporary layer. Drag and release to throw them. They
return after six idle seconds. Escape, scrolling, resizing or leaving the page
immediately restores the heading. Reduced motion disables the effect.

The source retains attribution to the CodePen concept that informed the
interaction.

## Letter Leap

Enter ↑ ↑ ↓ ↓ ← → ← → B A outside a form field to open the arcade.
The game loads on demand and waits for an explicit start. Space, Up or a
tap starts a run or jumps. Motion stops on a miss, a win or closing the dialog.

## Project disclosure

- Only one project may be open at a time.
- Expand and collapse uses a 420ms grid-row transition so layout opens without
  measuring height in JavaScript.
- Project-title weight shifts over 260ms to communicate the selected state.
- Desktop detail dividers draw top-down before their adjacent text settles in.
- Tablet and mobile horizontal detail dividers draw left-to-right.
- Key decision separators use the same drawn-rule motion as the detail
  dividers, staggered after the Key decisions column appears.
- Detail text fades and rises in a short cascade: Problem, Key decisions,
  Result, then project links.
- Expansion never moves keyboard focus automatically.

## History tabs

- Work and Education use a keyed panel transition so the selected history set
  fades and moves in the direction of the tab change.
- Entry rows settle in a short cascade after the panel changes, reinforcing
  that the content set has changed without adding scroll-driven motion.
- The animation uses only opacity and transform.

## Home/contact route transition

- Contact and Back home links use client-side navigation only for the home and
  contact routes, so the anchors still work normally without JavaScript.
- The transition uses the native View Transitions API when available.
  The sticky header stays in place without sliding or fading in either direction.
- When native route transitions are unavailable, a fixed snapshot of the current
  main content slides away while the incoming page settles in, avoiding a blank
  intermediate frame.
- Contact moves forward from right to left. Back home mirrors the direction.

## Direct feedback

- Links and buttons transition within 160-180ms.
- Project footer links use a transform-based underline reveal on hover and
  keyboard focus.
- Pressed actions move down by 1px.
- Each regular theme click starts a 180 ms colour transition immediately.

## Reduced motion

Under `prefers-reduced-motion: reduce`:

- The hero name renders at its settled weight.
- Project content appears and disappears without meaningful travel.
- History tab changes swap content immediately without panel travel.
- Home/contact navigation falls back to immediate route changes.
- Smooth scrolling and nonessential transitions are disabled.

## Performance rules

- Do not add global scroll listeners.
- Animate transforms, opacity, and variable-font axes only.
- Do not continuously measure layout.
- Stop requestAnimationFrame work when the interaction is inactive.
- Do not add GSAP, smooth scrolling, WebGL, or another motion dependency.

## Retro portfolio experiment

Five activations of Light/Dark spaced at most 600 ms apart toggle retro mode and return
the visitor to the top of the page. A staggered block wipe covers the design change. The theme persists across client-side
navigation and resets on reload. The original design is the default.

The uppercase title builds from connected four-square pieces. Each piece
stays hidden until 100 ms before its drop, then fades in and falls
one grid row at a time without rotating, building
each letter from the bottom up. Each shadow fades in over 320 ms once the last piece of that
letter lands. The second line on phones has its own drop area. Gravity mode can
interrupt the intro and uses the completed letters. Reduced motion skips
the assembly.
Clouds drift continuously at different speeds and stars twinkle independently. Reduced motion keeps the scene still.

### Retro project disclosure

The drawer expands in steps while ten columns of coloured blocks drop away
from left to right. Closing reverses the cascade. CSS transitions let the
columns reverse in place if the visitor changes direction mid-animation.
Reduced motion skips the blocks entirely.

### Retro history tabs

Each tab switch gives the words fresh random colours, start times and drop
heights. Bevelled tiles fall smoothly and settle without a
bounce, then fade to plain text. The last tile clears within 900 ms. The tabs and reading order stay
fixed, and reduced motion shows the new content immediately.

### Retro Home and Contact navigation

Rows of blocks sweep left to open Contact and right to return home, including
browser history and footer links. The route changes while the rows cover the
content below the sticky navbar. The navbar stays mounted and visible.
Reduced motion skips the wipe. Normal mode retains its existing transitions.

### Retro project dividers

The coloured lines between projects stay still. Four pixel brackets move
in at the corners of the project button on hover or keyboard focus. Reduced
motion shows the brackets immediately. Inside the drawer, the dividers start
at staggered intervals and finish together 1.5 seconds after opening.
Stacked layouts draw across instead of down.
Reduced motion shows the coloured lines in full.

### Retro project text

Problem, Key decisions and Result type out like RPG dialogue at 14 ms per
character. A blinking block cursor follows each paragraph and disappears
when the line finishes. Unrevealed text reserves its space. Screen readers,
reduced motion and forced colours get the complete text immediately.

### Retro Contact lettering

The heading flips one letter at a time like a row of arcade coins. A short
pink and mint shadow separates and rejoins behind the email line. Both
effects play once and are skipped when reduced motion is enabled.

### Retro Contact fields

The fields power on in sequence, expanding from a coloured line like an
arcade monitor. Focusing the form skips the remaining entrance delay. The
active label changes from a coloured square to a pixel arrow that nudges
twice. Reduced motion retains the static focus and validation indicators.

### Retro project power-up

Hovering or focusing a closed project gives Open the row's accent colour.
It squashes, jumps and lands once in 380 ms without moving the surrounding
text. Reduced motion keeps the colour change and skips the jump.
