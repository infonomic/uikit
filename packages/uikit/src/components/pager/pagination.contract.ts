import type { ComponentContract } from '../@types/contract.js'

/** Shared by the list and every button in it. */
const variant = {
  dashboard: 'infonomic-pagination-dashboard',
  default: 'infonomic-pagination-default',
  classic: 'infonomic-pagination-classic',
} as const

/**
 * Shared by every button: which end of a joined run it closes. Two options,
 * because a button that is alone in its run closes both ends.
 */
const roundedLeft = { 'rounded-left': 'infonomic-pagination-rounded-left' } as const
const roundedRight = { 'rounded-right': 'infonomic-pagination-rounded-right' } as const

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
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: {
        variant,
        roundedLeft,
        roundedRight,
        state: {
          active: 'infonomic-pagination-active',
        },
      },
    },
    firstButton: {
      plainClass: 'infonomic-pagination-first-button',
      moduleClass: 'first-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    previousButton: {
      plainClass: 'infonomic-pagination-previous-button',
      moduleClass: 'previous-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    nextButton: {
      plainClass: 'infonomic-pagination-next-button',
      moduleClass: 'next-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    lastButton: {
      plainClass: 'infonomic-pagination-last-button',
      moduleClass: 'last-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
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
