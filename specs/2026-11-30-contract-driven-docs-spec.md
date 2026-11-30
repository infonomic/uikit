# Component contracts as a design-system resource

Date: 2026-11-30
Status: Discussion draft
Applies to: `packages/uikit` (stories and generated reference documentation)
Sibling plan: none yet. One follows if the two experiments below go ahead.

Discussion note for after the M4 release of the framework-neutral core. It is
separate from that release and does not hold it.

The contracts are a step toward a design system where one description of a component can serve several consumers. A contract names each styled part, its public class hook, its modifiers, and the states and CSS variables its stylesheet reads. The class factory uses that description to assemble classes. The guards use it to check the stylesheet. An adapter author can read the same description to learn what to render. [Contract type](../packages/uikit/src/components/@types/contract.ts) · [Class factory](../packages/uikit/src/core/part-classes.ts)

## What Primer illustrates

GitHub's Primer is a sourced example of two ideas. It compiles shared token data: design tokens are stored in JSON5 and built with Style Dictionary. And it authors component stories by hand: the public React Button is TSX, and its Storybook story specifies the render function, the available controls and the defaults. [Primer token pipeline](https://github.com/primer/primitives#design-token-data) · [Button implementation](https://github.com/primer/react/blob/main/packages/react/src/Button/Button.tsx) · [Button stories](https://github.com/primer/react/blob/main/packages/react/src/Button/Button.stories.tsx)

## Where the contracts could help next

**Storybook.** Start with the existing Badge intent gallery. It already renders a real Badge for each value in the kit-wide intent list. The story could instead take its cases from the Badge contract, so it shows exactly the intents that Badge styles. The author still chooses the labels, layout, and examples, and the story still renders a real `<Badge>`. The same values could supply a Storybook control where they match the public prop.

Badge is a good pilot because its public intent values and its contract keys coincide. That does not hold everywhere, in two ways:

- Select's public size is `sm`, and its helper translates that to the CSS module key `popup-sm`. A control should offer `sm`.
- The helper test cases are test data, not story metadata. Their job is to exercise the helpers. The Chip cases include `variant: 'text'`, which is valid for the styling helper, while the React Chip uses `variant` for behaviours such as selectable and removable. Driving a React story from that table would give it the wrong controls.

[Badge story](../packages/uikit/src/components/badge/badge.stories.tsx) · [Badge contract](../packages/uikit/src/components/badge/badge.contract.ts) · [Select helper](../packages/uikit/src/components/inputs/select.classes.ts) · [Helper cases](../packages/uikit/tests/helpers/helper-cases.mjs) · [Chip helper](../packages/uikit/src/components/chips/chip.classes.ts)

**Documentation and behaviour.** A generated Modal anatomy reference could show that the backdrop carries `.infonomic-modal-backdrop` and that its CSS responds to `data-starting-style` and `data-ending-style`. Every part of every contract now has a description, so the reference has prose to print beside the class names. An interaction story serves a different purpose. Its author chooses the opening action, the dismissal scenario, and the focus outcome to check. The adapter and its underlying dialog primitive implement those behaviours. Generating a list of visual cases and authoring interaction behaviour stay separate jobs. The reference would also give maintainers a concrete list of parts and states to compare when porting a component between Infonomic and Byline. [Modal contract](../packages/uikit/src/widgets/modal/modal.contract.ts) · [Modal story](../packages/uikit/src/widgets/modal/modal.stories.tsx)

**Native consumers.** A future native Button could share the meaning of `danger`, the distinction between intent and variant, and the semantic token choices. CSS classes, cascade layers, and Base UI data attributes describe the web implementation. A native Dialog would still need platform-specific presentation, focus management, and dismissal.

## Proposal

After the release, try one contract-driven Badge story and one generated Modal anatomy reference. Together they would show which questions the existing TypeScript contracts can answer and where a consumer needs an authored example. Both experiments can use the contracts in their current format.

## What this means for the other documents

- `README.md`: at M4, document how consumers use the shipped contracts and helpers. Once a generated anatomy reference exists, link to it from the README.
- `AGENTS.md`: the existing guidance already tells contributors to keep contracts and stylesheets in step. Add a Storybook convention only if the pilot establishes one that future contributors should follow.
