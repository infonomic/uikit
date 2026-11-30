import type { ComponentContract } from '../@types/contract.js'

export const tabsContract = {
  name: 'Tabs',
  module: 'components/tabs/tabs.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-tabs-root',
      moduleClass: 'tabs-root',
    },
    list: {
      plainClass: 'infonomic-tabs-list',
      moduleClass: 'tabs-list',
    },
    trigger: {
      plainClass: 'infonomic-tabs-trigger',
      moduleClass: 'tabs-trigger',
    },
    content: {
      plainClass: 'infonomic-tabs-content',
      moduleClass: 'tabs-content',
      states: ['data-hidden'],
    },
  },
} as const satisfies ComponentContract
