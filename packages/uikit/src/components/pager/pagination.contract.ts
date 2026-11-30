import type { ComponentContract } from '../@types/contract.js'

/** Shared by the list and every button in it. */
const variant = {
  dashboard: 'infonomic-pagination-dashboard',
  default: 'infonomic-pagination-default',
  classic: 'infonomic-pagination-classic',
} as const

/** Shared by every button: which end of a joined run it closes. */
const shape = {
  'rounded-left': 'infonomic-pagination-rounded-left',
  'rounded-right': 'infonomic-pagination-rounded-right',
} as const

export const paginationContract = {
  name: 'Pagination',
  module: 'components/pager/pagination.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-pagination-root',
      moduleClass: 'pagination-root',
    },
    items: {
      plainClass: 'infonomic-pagination-items',
      moduleClass: 'pagination-items',
      modifiers: { variant },
    },
    numberButton: {
      plainClass: 'infonomic-pagination-number-button',
      moduleClass: 'number-button',
      modifiers: {
        variant,
        shape,
        state: {
          active: 'infonomic-pagination-active',
        },
      },
    },
    firstButton: {
      plainClass: 'infonomic-pagination-first-button',
      moduleClass: 'first-button',
      modifiers: { variant, shape },
    },
    previousButton: {
      plainClass: 'infonomic-pagination-previous-button',
      moduleClass: 'previous-button',
      modifiers: { variant, shape },
    },
    nextButton: {
      plainClass: 'infonomic-pagination-next-button',
      moduleClass: 'next-button',
      modifiers: { variant, shape },
    },
    lastButton: {
      plainClass: 'infonomic-pagination-last-button',
      moduleClass: 'last-button',
      modifiers: { variant, shape },
    },
    ellipses: {
      plainClass: 'infonomic-pagination-ellipses',
      moduleClass: 'ellipses',
    },
    mobileToggle: {
      plainClass: 'infonomic-pagination-mobile-toggle',
      moduleClass: 'mobile-toggle',
    },
  },
} as const satisfies ComponentContract
