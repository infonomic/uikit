import type { ComponentContract } from '../@types/contract.js'

export const dropdownContract = {
  name: 'Dropdown',
  module: 'components/dropdown/dropdown.module.css',
  parts: {
    trigger: {
      description: 'Opens the menu. Base UI `Menu.Trigger`. A hook only: no styles of its own.',
      plainClass: 'infonomic-dropdown-trigger',
    },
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
    group: {
      description: 'Groups related items. Base UI `Menu.Group`. A hook only.',
      plainClass: 'infonomic-dropdown-group',
    },
    label: {
      description: 'The label of a group. Base UI `Menu.GroupLabel`. A hook only.',
      plainClass: 'infonomic-dropdown-label',
    },
    subtrigger: {
      description: 'The item that opens a submenu. Base UI `Menu.SubmenuTrigger`. A hook only.',
      plainClass: 'infonomic-dropdown-subtrigger',
    },
  },
} as const satisfies ComponentContract
