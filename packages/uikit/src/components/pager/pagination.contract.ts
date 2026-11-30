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
      description: 'The `<nav>` around the list.',
      plainClass: 'infonomic-pagination-root',
      moduleClass: 'pagination-root',
    },
    items: {
      description: 'The list of buttons: a `<ul>`. Its variant class is repeated on every button.',
      plainClass: 'infonomic-pagination-items',
      moduleClass: 'pagination-items',
      modifiers: { variant },
    },
    numberButton: {
      description: 'A page number. `active` marks the current page.',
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
      description: 'Goes to the first page.',
      plainClass: 'infonomic-pagination-first-button',
      moduleClass: 'first-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    previousButton: {
      description: 'Goes to the previous page.',
      plainClass: 'infonomic-pagination-previous-button',
      moduleClass: 'previous-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    nextButton: {
      description: 'Goes to the next page.',
      plainClass: 'infonomic-pagination-next-button',
      moduleClass: 'next-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    lastButton: {
      description: 'Goes to the last page.',
      plainClass: 'infonomic-pagination-last-button',
      moduleClass: 'last-button',
      // Disabled is the native attribute or, on an element that has none, `data-disabled`.
      states: ['data-disabled'],
      modifiers: { variant, roundedLeft, roundedRight },
    },
    ellipses: {
      description: 'The gap marker between runs of page numbers.',
      plainClass: 'infonomic-pagination-ellipses',
      moduleClass: 'ellipses',
    },
    mobileToggle: {
      description:
        'The list item around a first, previous, next or last button. Hidden on narrow screens.',
      plainClass: 'infonomic-pagination-mobile-toggle',
      moduleClass: 'mobile-toggle',
    },
  },
} as const satisfies ComponentContract
