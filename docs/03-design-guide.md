# Design guide

Reference file: `reference/DESIGN.md` ("Academic Intelligence"). It is a reference, not a spec. The product only has the features listed in the stage files, so build the features first and let the design reference shape how they look.

## What already exists in the frontend

The design tokens were already mapped in earlier phases:

- `src/styles/_variables.scss` sets the Bootstrap overrides: brand palette, typography, radii, shadows, inputs, buttons, cards, modals, tables, badges.
- `src/styles/_base.scss` sets CSS variables: `--cm-blue`, `--cm-ink`, `--cm-ink-2`, `--cm-border`, `--cm-canvas`, `--cm-gradient`, `--cm-gradient-accent`, `--cm-shadow-1..3`, `--cm-glow`.
- Plus Jakarta Sans is installed.

Use these. Never hard code hex values that exist as tokens. Never add a second font or a second UI library.

## Rules for applying the reference

1. Bootstrap plus SCSS is the system. New styles go in a new partial per feature (for example `_documents.scss`, `_syllabus.scss`) imported in `main.scss`.
2. Use the existing shared components first (`Button`, `Card`, `Badge`, `Modal`, `ConfirmDialog`, `Pagination`, `EmptyState`, `ErrorState`, `Loader`, `PageHeader`).
3. Surfaces: white cards on the canvas color `#F7F8FC`, 1px `#E8EAF2` border, shadow level 1 at rest, level 2 on hover for clickable cards.
4. Primary gradient (`--cm-gradient`) is reserved for AI triggering actions and the main call to action of a screen: Generate questions, Generate plan, Send in chat, Practise this topic, Start duel. Ordinary actions use normal Bootstrap buttons.
5. Accent gradient (`--cm-gradient-accent`) only for the recommended next action card and the top score in the revision order.
6. Corners: buttons and inputs 0.5rem, cards 1rem, modals and floating panels 1.5rem, pills fully rounded.
7. Text: primary ink `#11152D`, secondary `#626A80`. Never pure black.
8. Status is never shown by color alone. Always pair color with text or an icon.

## Status colours (use consistently on every screen)

| Meaning | Colour | Where |
| --- | --- | --- |
| Strong, ready, reviewed, done | green | performance label, document status, review status |
| Developing, processing (animated), in progress | amber or blue | performance label, document status |
| Weak, failed, rejected, overdue | red | performance label, document status, review status, plan items |
| Not Yet Assessed, queued, pending | grey | labels and statuses |

Use soft backgrounds with matching text, like the reference status badge (`#EEF4FF` background with `#0077FE` text).

## Reference components: use or skip

| Reference component | Decision | Used for |
| --- | --- | --- |
| Primary, secondary, ghost buttons | Use | everywhere, per rule 4 |
| Status badges | Use | documents, questions, topic labels |
| AI highlight chips | Use | AI origin badge on topics, AI sourced answers, recommended topic |
| Citation and source pill | Use | chat sources (Stage 6) |
| AI synthesis pane with gradient hairline on top | Use, lightly | agents dashboard main card, chat answer container |
| Inputs and checkboxes | Use | already covered by Bootstrap overrides |
| Cards and study panels | Use | all list items and panels |
| Flashcard deck module with 3D flip | Skip | no flashcard feature exists |
| Study streaks, achievement badges, gamification | Skip | no backend support |
| Luminescent glow | Use rarely | only the main AI trigger button on hover |
| Dark mode | Skip | `$enable-dark-mode` is false |
| Fixed bottom utility sheets on mobile | Skip | use the existing responsive layout, horizontal scroll for tables |
| Display type with gradient text | Skip except one hero metric at most | keep headings plain |
| Persistent 260px rail and contextual pane | Keep the existing sidebar and course tab bar | no extra panes |

## Layout

Keep the existing app shell (sidebar, navbar, main content). Inside a course, the workspace layout gives a course header and a tab bar. Content areas use the existing container and spacing scale (`space-md`, `space-lg`). Phone width must work: stack columns, scroll tables horizontally, keep the chat input reachable.

## Accessibility

Visible focus on every interactive element, labels on inputs, keyboard operation for modals, chat and the quiz board, `aria-live` on loading and result messages.
