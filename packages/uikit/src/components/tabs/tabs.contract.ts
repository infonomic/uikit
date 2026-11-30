import type { ComponentContract } from '../@types/contract.js'

export const tabsContract = {
  name: 'Tabs',
  module: 'components/tabs/tabs.module.css',
  parts: {
    root: {
      description: 'The tabs and their panels. Base UI `Tabs.Root`.',
      plainClass: 'infonomic-tabs-root',
      moduleClass: 'tabs-root',
    },
    list: {
      description: 'The row of tabs. Base UI `Tabs.List`.',
      plainClass: 'infonomic-tabs-list',
      moduleClass: 'tabs-list',
    },
    trigger: {
      description: 'One tab. Base UI `Tabs.Tab`.',
      plainClass: 'infonomic-tabs-trigger',
      moduleClass: 'tabs-trigger',
    },
    content: {
      description:
        'One panel. Base UI `Tabs.Panel`. Hidden while it has `data-hidden`, and while it has `data-ending-style`: there is no exit animation, so an outgoing panel that is still mounted does not show beside the incoming one.',
      plainClass: 'infonomic-tabs-content',
      moduleClass: 'tabs-content',
      states: ['data-hidden', 'data-ending-style'],
    },
  },
} as const satisfies ComponentContract
