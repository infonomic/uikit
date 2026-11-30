import type { ComponentContract } from '../@types/contract.js'

export const scrollToTopContract = {
  name: 'ScrollToTop',
  module: 'components/scroll-to-top/scroll-to-top.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-scroll-to-top',
      moduleClass: 'scroll-to-top',
      modifiers: {
        visibility: {
          'scroll-to-top-shown': 'infonomic-scroll-to-top-shown',
        },
      },
    },
  },
} as const satisfies ComponentContract
