import type { ComponentContract } from '../@types/contract.js'

export const accordionContract = {
  name: 'Accordion',
  module: 'components/accordion/accordion.module.css',
  parts: {
    root: {
      description: 'Groups the items. Base UI `Accordion.Root`. A hook only: no styles of its own.',
      plainClass: 'infonomic-accordion-root',
    },
    item: {
      description: 'One collapsible section. Base UI `Accordion.Item`.',
      plainClass: 'infonomic-accordion-item',
      moduleClass: 'item',
    },
    header: {
      description: 'The heading that wraps the trigger. Base UI `Accordion.Header`.',
      plainClass: 'infonomic-accordion-header',
      moduleClass: 'header',
    },
    trigger: {
      description: 'The button that opens and closes its item. Base UI `Accordion.Trigger`.',
      plainClass: 'infonomic-accordion-trigger',
      moduleClass: 'trigger',
    },
    content: {
      description:
        'The collapsible panel. Base UI `Accordion.Panel`. Animates its height open and closed, so the behaviour layer must publish the panel height.',
      plainClass: 'infonomic-accordion-content',
      moduleClass: 'content',
      states: ['data-open', 'data-ending-style'],
      suppliedVariables: ['--accordion-panel-height'],
    },
  },
} as const satisfies ComponentContract
