import type { ComponentContract } from '../@types/contract.js'

export const dropdownContract = {
  name: 'Dropdown',
  module: 'components/dropdown/dropdown.module.css',
  parts: {
    content: {
      plainClass: 'infonomic-dropdown-content',
      moduleClass: 'dropdown-content',
      states: ['data-side'],
    },
    subcontent: {
      plainClass: 'infonomic-dropdown-subcontent',
      moduleClass: 'dropdown-subcontent',
      states: ['data-side'],
    },
    item: {
      plainClass: 'infonomic-dropdown-item',
      moduleClass: 'dropdown-item',
      states: ['data-highlighted'],
    },
    separator: {
      plainClass: 'infonomic-dropdown-separator',
      moduleClass: 'dropdown-separator',
    },
  },
} as const satisfies ComponentContract
