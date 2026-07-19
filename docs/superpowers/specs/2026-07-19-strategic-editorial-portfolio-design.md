# Strategic Editorial Portfolio Redesign

Date: 2026-07-19

## Context

The portfolio currently uses several patterns that are common in AI-generated or template-driven portfolio sites: a custom ring cursor, mouse-following glow, magnetic buttons, broad positioning statements, decorative metrics, repeated pill cards, and generic calls to action such as “Let’s talk.”

The redesign should present Dilly as a senior product designer who works across product strategy, business constraints, systems, and Scrum delivery. The site is primarily intended for a Chinese-speaking professional audience, while the global site frame and homepage content remain in English. About content may remain Chinese or mixed Chinese and English. Existing case-study narratives retain their current language.

## Goals

- Present a calm, precise, senior product-design profile.
- Make business context, strategy, system thinking, and Scrum delivery visible.
- Replace generic portfolio language with direct statements and existing evidence.
- Give the homepage a distinctive editorial structure without making it feel like a visual-design experiment.
- Keep the portfolio responsive, accessible, and technically maintainable.
- Reduce continuous pointer-driven work and remove interaction patterns that resemble common AI portfolio templates.
- Improve the build and release gates so production deployment fails on lint, type, or build errors.

## Non-goals

- Do not rewrite the substance of the four case studies.
- Do not redesign the internal layout of the four case-study pages in this iteration.
- Do not imply that Dilly is currently looking for a full-time role.
- Do not re-encode the complete 76 MB image library without a separate image-quality review.
- Do not add scroll hijacking, forced horizontal scrolling, or motion that blocks reading.

## Audience and Language

Primary audience:

- Product leaders, hiring managers, PMs, engineers, and designers in Chinese-speaking product teams.
- People considering Dilly for speaking invitations, product-design consultations, or informal professional conversations.

Language rules:

- Global navigation, homepage, metadata, and footer use English.
- About remains Chinese or mixed Chinese and English.
- Side-project and case-study content retains the language that best fits the existing work.
- Technical terms such as Scrum, Design System, Product Strategy, and DesignOps may remain in English.

## Brand Position

The site should communicate:

1. Dilly frames product problems before moving into solutions.
2. Dilly works with user evidence and business constraints.
3. Dilly stays involved through refinement, implementation, QA, and release.
4. Dilly improves systems and workflows, not only individual screens.
5. Dilly has experience sharing product-design practice through talks and articles.

Claims must be supported by existing portfolio evidence. The documented 20% workflow-efficiency improvement may be used. Unsupported metrics, superlatives, and decorative statistics must be removed.

## Visual Direction

The approved direction is “Strategic Editorial.”

Core characteristics:

- Neutral black, warm white, and restrained gray palette.
- Thin rules, clear numbering, compact monospace labels, and deliberate whitespace.
- Reduced border radius and fewer floating cards.
- System cursor with editorial hover and focus responses.
- Images remain important but do not overwhelm project context.
- No cursor ring, cursor glow, aurora glow, or pointer-following spotlight.
- Motion supports hierarchy and reading order rather than acting as decoration.

## Global Navigation

Desktop navigation:

- `Work`
- `About`
- `Experience`
- `LinkedIn ↗`

The `Experience` item links to the existing resume route, which must be exposed in the router and navigation if it is not currently available.

Mobile navigation uses the same labels. The trigger must have dynamic open and close labels, a stable `aria-controls` relationship, predictable keyboard focus, and at least a 44-by-44-pixel touch target.

Remove:

- `Let's talk`
- Magnetic movement
- Hover scale on the logo
- Glass effects that reduce text or border clarity

## Homepage

### Hero

Approved positioning:

> Senior Product Designer working across product strategy, systems, and delivery.

Approved supporting copy:

> I work with PM, engineering, and QA from product framing through release. Research and business constraints guide decisions the team can act on.

Supporting facts may include:

- `Current focus / SaaS product design`
- `Working style / Research to release`
- `Also working on / Design systems · DesignOps`

Remove the current decorative metrics, availability messaging, mouse parallax, magnetic buttons, aurora glow, and generic “About me” or “See the work” button treatment. Primary navigation into work should remain obvious through a direct text link and the page structure.

### Selected Case Studies

Use the approved “Editorial rows” pattern.

Each of the four projects receives equal weight and contains:

- Project number.
- Product or project type.
- Project title.
- One concise sentence describing the focus.
- A wide project image.
- A direct arrow or `View case study` link.

Desktop layout:

- Number.
- Text block.
- Wide image.
- Arrow.

Mobile layout:

- Number, title, and description.
- Image below the text.
- Full-width case-study link.

The rows use thin separators instead of independent rounded cards. Hover changes image saturation or scale only slightly and moves the arrow by a few pixels. Keyboard focus must provide equivalent feedback.

### Practice

Use three evidence-oriented categories:

1. `Product framing`
   - Clarify the problem, scope, constraints, and decision criteria before solutions.
2. `Systems & operations`
   - Build reusable patterns, templates, and workflows that reduce repeated work.
3. `Scrum delivery`
   - Stay involved through refinement, implementation, QA, and release.

The section must not claim results that are not supported elsewhere on the site.

### Side Work

UI exercises, visual design, and photography remain available but have lower hierarchy than the four main case studies.

Use plain section names:

- `Side projects`
- `Visual work`
- `Photography`

Avoid:

- `UI Explorations`
- `Daily UI design`
- Broad statements about systems, rhythm, or product moments that do not describe the actual work.

The image modal remains, but its accessibility and focus behavior must be corrected.

### Methods Section

Retain the continuous Marquee and the existing `Inspiration → Ideation → Implementation` sequence.

The section becomes a purposeful entry into the existing Design Methods pages.

Approved heading:

> Methods selected for the decision at hand.

Approved supporting copy:

> I use these tools to make assumptions visible, align the team, and decide what to test next. They are a working reference, not a fixed process.

The three stages link to:

- Inspiration: frame the business context, user evidence, and constraints.
- Ideation: generate options, compare trade-offs, and make direction discussable.
- Implementation: prototype, test, measure, and work through release.

The existing image rail becomes a smaller `Working materials` strip. It must not use vertical-scroll-driven horizontal translation. On mobile it uses user-controlled CSS scroll snap.

Remove the Steve Jobs quote. The section should express Dilly’s own working principle.

### Footer

Approved contact framing:

> Speaking invitations, product design consultations, or coffee chats

Display:

- `byby325@gmail.com`
- `LinkedIn ↗`

Do not use:

- `Let's collaborate`
- `Have a product worth designing well?`
- `memorable`
- `Designed & built with care`
- Full-time-role or job-search availability language

## About and Experience

About retains its current page structure and mixed-language character. Copy receives a clarity and evidence pass.

Prioritize:

- SaaS product work.
- Product framing and research.
- Scrum collaboration with PM, engineering, and QA.
- Design System and DesignOps work.
- The documented 20% workflow-efficiency improvement.
- Talks, writing, training, and knowledge sharing.

Remove or rewrite:

- `What I bring to the table`
- `Tools of the trade`
- Generic statements about exceeding expectations.
- Decorative emoji in the main heading.
- Tool lists that receive more visual emphasis than decisions, outcomes, or collaboration.

The Experience route should be reachable through global navigation. Existing content can remain mixed-language but must use consistent role names, date formatting, and evidence standards.

## Case-study Pages

The four case-study pages retain their current internal layouts and narratives.

Allowed changes:

- New global navigation and footer.
- System cursor.
- Shared typography, focus, and responsive fixes.
- Router-based return links.
- Accessibility fixes.
- Image loading, sizing, and performance improvements that do not change content.

Disallowed changes:

- Reordering chapters.
- Rewriting research conclusions.
- Replacing the project hero structure.
- Converting all pages to a new editorial case-study template.

## Motion and Interaction

### Cursor

Use the native system cursor. Interaction feedback comes from:

- Underlines.
- Border changes.
- Slight image treatment.
- Arrow movement.
- Visible keyboard focus.

Remove `CustomCursor`, cursor CSS variables, cursor ring and glow styles, and `data-cursor-hover` attributes that exist only for the custom cursor.

### GSAP

Use GSAP only on the homepage for:

- Initial hero entrance.
- Staggered entrance of editorial project rows.

Implementation constraints:

- No ScrollTrigger-based scroll hijacking.
- No pointer tracking.
- No large scale changes.
- Use component-scoped GSAP contexts and clean them up on unmount.
- Reduced-motion users see the final state immediately.
- Other pages continue to use the lightweight reveal directive or CSS.

### Marquee

The homepage Marquee remains.

Requirements:

- Stable transform-based animation.
- Pause on pointer hover and keyboard focus.
- Stop in reduced-motion mode.
- Duplicate text remains hidden from assistive technology.
- No layout shift when fonts load.

### Lottie Scroll Cue

The Lottie scroll cue remains.

Requirements:

- Remove duplicate autoplay bindings.
- Keep the cue out of the accessibility tree when it is decorative.
- Avoid blocking the initial page render.
- Stop animation for reduced-motion users.
- Preserve a text or native-link target for keyboard users.

## Responsive Design

Required validation widths:

- 375 px.
- 768 px.
- 1024 px.
- 1440 px.

Rules:

- No horizontal page overflow.
- Mobile body copy remains at least 16 px.
- Touch targets are at least 44 by 44 px.
- Editorial project rows stack into a text-first, image-second layout.
- Method stages and working-material images use manual scroll snap on narrow screens.
- Marquee typography scales down without clipping.
- Navigation, modal controls, and contact links remain reachable without hover.
- Case-study content does not inherit homepage-only grid constraints.

## Accessibility

- Remove the universal `font-weight: normal` reset.
- Use a 16 px body-text baseline.
- Preserve semantic heading order.
- Provide visible `:focus-visible` styles.
- Ensure icon-only buttons have specific accessible names.
- Manage focus when opening and closing the mobile menu and image modal.
- Restore focus to the triggering element when a modal closes.
- Lock background scroll only while a modal or mobile menu is open.
- Use correct `dialog` semantics only when focus is constrained to a modal interaction.
- Ensure image alternative text describes content rather than file order.
- Respect `prefers-reduced-motion`.

## Technical Structure

Split the current homepage into bounded units:

- `HomeHero`
- `ProjectIndex`
- `PracticeSection`
- `SideWorkGallery`
- `MethodsSection`
- Homepage content data

Each unit owns its markup and local interaction. Shared design tokens, typography, buttons, links, and responsive rules remain in the global style system.

Remove confirmed dead code and starter artifacts only after checking imports. Likely candidates include:

- Custom cursor component.
- Magnetic directive and unused magnetic wrapper.
- Spotlight directive where it only supports pointer-following decoration.
- Starter counter store.
- Unused starter icon components.
- Unused modal implementation.

Do not delete source images solely because a filename scan cannot find a direct string reference; Vite dynamic imports and template-generated paths must be checked first.

## Routing

- Use router hash navigation for returning to `#selected-projects`.
- Remove case-page `setTimeout` navigation and hard-coded `scrollTop: 800`.
- Keep saved-position restoration.
- Avoid smooth scrolling when reduced motion is requested.
- Ensure every public route has a meaningful document title.
- Expose the existing Experience or Resume page through a stable route and navigation label.

## CSS

- Remove the universal font-weight reset.
- Set body copy to 16 px.
- Remove cursor-ring and spotlight tokens.
- Reduce unnecessary `will-change`.
- Replace broad `transition-all` declarations on primary components with explicit properties.
- Reduce excessive pill and rounded-card usage.
- Retain a visible, consistent focus system.
- Keep homepage-only editorial rules out of case-study content styles.

## Performance

Priority changes:

1. Remove continuous pointer-driven animation loops.
2. Keep GSAP scoped to homepage entrance motion.
3. Keep Lottie but avoid duplicate initialization and respect reduced motion.
4. Optimize the four homepage project covers with visually reviewed modern formats.
5. Add dimensions or stable aspect-ratio containers to prevent image layout shift.
6. Keep route-level lazy loading for non-home pages.
7. Report the largest case-study assets separately.

The complete 76 MB image library is not batch-recompressed in this iteration.

## Tooling and CI

Current audit result:

- Production dependencies: zero reported vulnerabilities.
- Development tooling: one high and two moderate reported vulnerabilities, centered on the old Vite toolchain.

Required changes:

- Upgrade Vite and the Vue plugin to a compatible supported release.
- Keep the Node version compatible locally and in CI.
- Make `npm run lint` read-only.
- Add a separate `lint:fix` command.
- Remove the CI fallback that allows type-check failures.
- Require lint, type-check, and build to pass before Firebase deployment.
- Update GitHub Actions to supported major versions.
- Pin or otherwise make the Firebase CLI version deterministic.

Major dependency upgrades must pass the complete verification suite before merging.

## Error Handling

- Image failures show a neutral accessible fallback without leaving broken controls.
- Modal and menu state always restore body scrolling during teardown.
- GSAP or Lottie initialization failure must not hide content.
- Route-navigation failure must leave a usable link target.
- Production build failure must stop deployment.

## Verification

Automated checks:

- ESLint with zero errors.
- TypeScript type-check.
- Production build.
- Dependency audit, with production and development results reported separately.
- Git diff and generated-asset review.

Browser checks:

- Home, About, Experience, Design Methods, and four case-study routes.
- 375, 768, 1024, and 1440 px layouts.
- No horizontal overflow.
- Mobile menu keyboard behavior.
- Image modal open, close, Escape, focus return, and scroll lock.
- Marquee hover, focus, and reduced-motion behavior.
- Lottie cue and reduced-motion behavior.
- Homepage project rows with mouse, keyboard, and touch-sized controls.
- Console errors and broken images.

## Acceptance Criteria

- No `Let's talk`, `Let's collaborate`, or job-search availability language remains in the global frame.
- The native cursor is used throughout the site.
- Homepage case studies use the approved Editorial rows layout.
- The Methods section links to the three existing phase pages and retains its Marquee; the Hero retains the Lottie scroll cue.
- Existing case-study internal layouts and narratives remain intact.
- About remains Chinese or mixed-language and contains evidence-oriented wording.
- The footer invites speaking, design consultation, and coffee-chat contact.
- All required viewport checks pass without horizontal overflow.
- Keyboard users can operate navigation, modal, and project links.
- Reduced-motion users receive a complete, readable page without continuous animation.
- Lint, type-check, and build all pass before deployment.
- Production deployment is not part of this implementation unless separately requested.
