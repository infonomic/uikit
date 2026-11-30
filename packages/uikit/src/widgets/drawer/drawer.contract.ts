import type { ComponentContract } from '../../components/@types/contract.js'

export const drawerContract = {
  name: 'Drawer',
  module: 'widgets/drawer/drawer.module.css',
  parts: {
    backdrop: {
      plainClass: 'infonomic-drawer-backdrop',
      moduleClass: 'backdrop',
      states: ['data-starting-style', 'data-ending-style'],
    },
    wrapper: {
      plainClass: 'infonomic-drawer-wrapper',
      moduleClass: 'drawer-wrapper',
      modifiers: {
        width: {
          'drawer-narrow': 'infonomic-drawer-narrow',
          'drawer-medium': 'infonomic-drawer-medium',
          'drawer-wide': 'infonomic-drawer-wide',
        },
        depth: {
          'drawer-depth-0': 'infonomic-drawer-depth-0',
          'drawer-depth-1': 'infonomic-drawer-depth-1',
          'drawer-depth-2': 'infonomic-drawer-depth-2',
        },
      },
      states: ['data-open', 'data-closed', 'data-starting-style', 'data-swiping'],
      suppliedVariables: ['--drawer-swipe-movement-x'],
    },
    container: {
      plainClass: 'infonomic-drawer-container',
      moduleClass: 'drawer-container',
    },
    topActions: {
      plainClass: 'infonomic-drawer-top-actions',
      moduleClass: 'drawer-top-actions',
    },
    header: {
      plainClass: 'infonomic-drawer-header',
      moduleClass: 'drawer-header',
    },
    content: {
      plainClass: 'infonomic-drawer-content',
      moduleClass: 'drawer-content',
    },
  },
} as const satisfies ComponentContract
