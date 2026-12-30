# ACCELERON Coaching Academy Shillong — Cinematic Scroll Website

This edition is rebuilt around the **actual ACCELERON Google Sites HTML supplied by the user**. The institute's own text, logo, original page photographs, navigation destinations, registration forms and WhatsApp destination are used. It is not restaurant content with institute labels.

## Run locally

1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8000`.
4. Visit `http://localhost:8000`.

Opening `index.html` directly may work, but a local server is recommended.

## Source fidelity

- The original ACCELERON logo and all six distinct content-photo URLs from the supplied HTML are reused directly from Google Sites' image CDN. No replacement stock photos have been added.
- The page preserves the institute's programme, student eligibility, teaching philosophy, achievements, long-term course, session dates, crash course, scholarship range, registration offers, admission inclusions and refund policy.
- The original Home, Accommodation, Services, About, Testimonials and Contact Google Sites destinations are retained in navigation and footer links.
- The three original Google Forms destinations are retained for EBO, SRO and LEO registration.
- WhatsApp uses the original phone destination (`wa.me/918415956592`); phone and email are linked with `tel:` and `mailto:`. The Instagram profile link is formed from the exact handle shown in the source page.
- The original HTML contains historical 2026 registration windows and course dates. These are shown as source-provided information, not presented as current availability. Confirm new dates and fees with the academy before publishing.

## Design and motion, step by step

1. **Source content audit** — source logo, photographs, text, navigation, registration forms, WhatsApp number and contact details are identified from the supplied HTML.
2. **Design system** — `design.md` is included unchanged. The site uses the documented black / white / parchment surfaces, Action Blue accent, SF-like tight display typography, pill CTAs, full-bleed photo treatment and whitespace-led hierarchy.
3. **Institute information architecture** — content is ordered as hero, academy philosophy, belief, pathways, achievers, teaching method, scholarships, course structure, admissions, policy and contact.
4. **Image placement** — the original Google Sites logo and source photographs are used in the hero, editorial band, achiever, student stories and scholarship areas. Images load directly from the original source host.
5. **Navigation and links** — all page-level navigation points to the original Google Sites pages; registration cards point to the actual source forms; contact actions open phone, email and WhatsApp.
6. **Scroll storytelling** — GSAP ScrollTrigger reveals headings and cards, shifts the hero photograph and orbit graphics with scroll, and reveals achievement and scholarship imagery. Lenis provides smooth wheel scrolling on desktop.
7. **Responsive behavior** — the layout changes to single-column storytelling on phones, with a collapsible navigation menu and touch-friendly controls.
8. **Accessibility and fallback** — `prefers-reduced-motion` is respected; native scrolling and IntersectionObserver reveals keep the content usable if animation CDNs fail.

## Files

- `index.html` — complete academy website and original destinations
- `styles.css` — responsive design system and motion styling
- `app.js` — menu, progress, smooth scrolling and scroll-linked animation
- `data.js` — editable academy programme and session data reference
- `design.md` — supplied design specification
- `MOTION-PLAN.md` — section-by-section motion plan
- `SOURCE-CONTENT-MAP.md` — source asset and link mapping
- `source-reference/ACCELERON-original-source.html` — archived copy of the exact supplied source HTML
- `reference-screenshots/` — original design-instruction screenshots and build notes from the supplied design ZIP

## External dependencies

Google Fonts, GSAP, ScrollTrigger and Lenis are loaded from public CDNs. The site still renders without the animation libraries; it falls back to normal scrolling and basic reveals. The original academy images are hosted on Google Sites and therefore require an internet connection.


## Prepare with purpose — image sources

The four teaching-method slider cards use free-to-use Pexels photographs, loaded from the Pexels image CDN:

- Teaching — Tima Miroshnichenko: https://www.pexels.com/photo/teacher-standing-in-front-of-a-class-5427870/
- Study materials — Tony Schnagl: https://www.pexels.com/photo/student-studying-on-a-wooden-table-5588404/
- Weekly mock tests — Keyla Brito: https://www.pexels.com/photo/focused-student-in-classroom-writing-exam-37828316/
- Champion scholarships — Phạm Anh: https://www.pexels.com/photo/photo-of-a-girl-receiving-a-certificate-6623387/

The cards include descriptive alt text, lazy loading, and a subtle image zoom on hover. The images remain externally hosted and therefore need an internet connection. Review the current Pexels licence and source pages before commercial publication.
