# ACCELERON motion plan

## Scroll sequence
1. **Hero** — typography enters in sequence; original academy image settles into place; orbit rings and NEET/JEE/CUET markers drift at different scroll speeds.
2. **Academy statement** — oversized "We don't arrive to rival. We rise above." message reveals in two beats.
3. **Belief** — near-black editorial chapter with a large quote and quiet supporting copy.
4. **Pathways** — four full-surface programme tiles reveal with staggered upward movement; the horizontal ticker continues independently.
5. **Achievements** — source photographs reveal with a restrained scale settle; achiever facts and student stories enter in sequence.
6. **Method** — four teaching / resources / assessment / scholarship cards rise into view.
7. **Scholarships** — source photograph and blue scholarship seal scale into view.
8. **Course plan** — course cover and session list enter with staggered timing.
9. **Admissions** — the three source registration offer cards reveal one after another.
10. **Contact** — large closing typography and contact actions enter from below.

## Motion engineering
- GSAP + ScrollTrigger animate transforms and opacity, not layout-heavy geometry.
- Lenis is enabled only for desktop wheel scrolling; touch scrolling remains native.
- IntersectionObserver is the fallback if GSAP is unavailable.
- `prefers-reduced-motion` removes the cinematic effects and leaves the information fully readable.
- Animation libraries are progressively enhanced from CDN; core content and links do not depend on them.
