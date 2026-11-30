import type { ComponentContract } from '../@types/contract.js'

export const toastContract = {
  name: 'Toast',
  module: 'components/notifications/toast.module.css',
  parts: {
    viewport: {
      plainClass: 'infonomic-toast-viewport',
      moduleClass: 'viewport',
      modifiers: {
        position: {
          'top-left': 'infonomic-toast-top-left',
          'top-right': 'infonomic-toast-top-right',
          'bottom-left': 'infonomic-toast-bottom-left',
          'bottom-right': 'infonomic-toast-bottom-right',
        },
      },
    },
    root: {
      plainClass: 'infonomic-toast-root',
      moduleClass: 'root',
      states: ['data-starting-style', 'data-ending-style', 'data-swipe-direction'],
      suppliedVariables: ['--toast-swipe-movement-x', '--toast-swipe-movement-y'],
    },
    content: {
      plainClass: 'infonomic-toast-content',
      moduleClass: 'content',
    },
    header: {
      plainClass: 'infonomic-toast-header',
      moduleClass: 'header',
    },
    close: {
      plainClass: 'infonomic-toast-close',
      moduleClass: 'close',
    },
    title: {
      plainClass: 'infonomic-toast-title',
      moduleClass: 'title',
    },
    description: {
      plainClass: 'infonomic-toast-description',
      moduleClass: 'description',
    },
    action: {
      plainClass: 'infonomic-toast-action',
      moduleClass: 'action',
    },
  },
} as const satisfies ComponentContract
