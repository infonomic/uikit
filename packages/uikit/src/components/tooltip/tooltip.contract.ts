import type { ComponentContract } from '../@types/contract.js'

export const tooltipContract = {
  name: 'Tooltip',
  module: 'components/tooltip/tooltip.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-tooltip',
      moduleClass: 'tooltip',
      states: ['data-open', 'data-side'],
    },
    arrow: {
      plainClass: 'infonomic-tooltip-arrow',
      moduleClass: 'tooltip-arrow',
      states: ['data-side'],
    },
    arrowFill: {
      plainClass: 'infonomic-tooltip-arrow-fill',
      moduleClass: 'arrow-fill',
    },
    arrowOuterStroke: {
      plainClass: 'infonomic-tooltip-arrow-outer-stroke',
      moduleClass: 'arrow-outer-stroke',
    },
    arrowInnerStroke: {
      plainClass: 'infonomic-tooltip-arrow-inner-stroke',
      moduleClass: 'arrow-inner-stroke',
    },
  },
} as const satisfies ComponentContract
