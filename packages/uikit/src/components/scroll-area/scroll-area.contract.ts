import type { ComponentContract } from '../@types/contract.js'

export const scrollAreaContract = {
  name: 'ScrollArea',
  module: 'components/scroll-area/scroll-area.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-scroll-area',
      moduleClass: 'root',
    },
    viewport: {
      plainClass: 'infonomic-scroll-area-viewport',
      moduleClass: 'viewport',
    },
    scrollbar: {
      plainClass: 'infonomic-scroll-area-scrollbar',
      moduleClass: 'scrollbar',
      states: ['data-orientation'],
    },
    thumb: {
      plainClass: 'infonomic-scroll-area-thumb',
      moduleClass: 'thumb',
    },
    corner: {
      plainClass: 'infonomic-scroll-area-corner',
      moduleClass: 'corner',
    },
  },
} as const satisfies ComponentContract
