---
name: interactive-posts
description: Build, improve, or review interactive blog posts and visual essays with embedded diagrams, charts, simulations, or animated explanations. Use for reader controls, mobile gestures, rendering performance, and accessibility in articles.
---

# Interactive posts

Adapted from [Sam Rose’s thread on interactive writing](https://x.com/samwho/status/2138314134546440269). Apply the relevant guidance to each figure. Preserve the article’s voice and existing stack.

## Give the reader control

Identify what the reader should learn by changing one thing. Make the initial state legible, put the action near the explanation, and show its consequence immediately. Let the reader choose when to advance, repeat, or reset. Avoid starting a timed lesson when the figure scrolls into view.

For example, in a queueing demo, let the reader add one request and see where it waits. Place “Add request” and “Process next” below the queue so a thumb never covers the result. Keep the controls in place as the queue grows.

- Reserve space for the figure before it loads. Use a responsive wrapper with CSS `aspect-ratio` where appropriate. Allow room for changing labels, counters, and wrapped text so adjacent paragraphs and controls stay put.
- Keep vertical page scrolling available even when a gesture starts inside a large figure. For a horizontal drag surface, try `touch-action: pan-y pinch-zoom`. Limit gesture overrides to the actual control. Use `touch-action: manipulation` on repeated-tap buttons and preserve page zoom.
- On pointer down, capture the active pointer with `event.currentTarget.setPointerCapture(event.pointerId)`. Track that ID and clear drag state on pointer up, cancellation, or lost capture. Provide a keyboard and tap alternative to dragging.

## Choose the simplest renderer that works

Start with native HTML controls and SVG or DOM elements for diagrams and charts. Add a dependency only when it solves a concrete problem. Prefer CSS transitions, keyframes, or the Web Animations API for known motion. Favor transform and opacity when possible so the browser can composite motion efficiently.

Reserve `requestAnimationFrame` for drawing or simulation that needs per-frame code. Use elapsed time so speed holds across refresh rates. Move expensive computations to a Web Worker when they block input. Consider transferring an OffscreenCanvas to a worker if drawing itself is the bottleneck and target browsers support it.

Use IntersectionObserver to suspend offscreen work, including ongoing animations. Preserve progress and the reader’s pause choice. On return, resume only previously running work and reset the timing baseline. Clean up observers, listeners, workers, and animation handles when the figure unmounts.

## Keep canvas sharp and stable

When canvas is warranted, keep logical coordinates in CSS pixels.

1. Measure the displayed size with ResizeObserver. Give the canvas an explicit CSS size independent of its backing bitmap.
2. Multiply each CSS dimension by the current devicePixelRatio and round to whole pixels. Assign only changed bitmap dimensions. Setting either dimension clears the bitmap and resets context state.
3. Restore the 2D transform using the actual bitmap-to-CSS ratios with `setTransform`, restore drawing styles, and redraw the current scene synchronously after sizing. Waiting for the next animation frame can produce a blank flash, especially while paused.
4. Watch a resolution media query matching the current pixel ratio with `matchMedia`. When it changes, repeat sizing and redraw, then register a fresh query for the new ratio. Test browser zoom and switching displays where possible.

## Verify the reading experience

For a review, report reproducible issues with their reader impact and smallest useful fix. For implementation, exercise the changed figures and report what passed and what remains untested.

- On a narrow screen, scroll through the figure, tap rapidly, drag beyond the handle, cancel, and retry. Check that the result stays visible and the page stays stable.
- Operate controls by keyboard. Check names, values, focus order, and meaningful state changes in the accessibility tree. Listen with VoiceOver or another screen reader when available. Summarize the visual result in text and avoid announcing every frame.
- In Chrome DevTools, open Rendering via the command menu. Emulate color vision deficiencies, reduced contrast, and blurred vision. Use labels, shapes, or patterns where color alone carries meaning. Restore normal emulation afterward. Verify that reduced motion preserves the lesson.
- Enable paint flashing to spot unexpected redraws while idle or interacting. Check that offscreen work stops and returning preserves state. Compare perceived smoothness with DevTools closed, since inspection can slow DOM-heavy pages and skew the FPS counter.
