import type { ComponentContract } from '../@types/contract.js'

export const alertContract = {
  name: 'Alert',
  module: 'components/notifications/alert.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-alert',
      moduleClass: 'alert',
      modifiers: {
        layout: {
          'alert-with-title': 'infonomic-alert-with-title',
        },
        motion: {
          fade: 'infonomic-alert-fade',
        },
        intent: {
          primary: 'infonomic-alert-primary',
          secondary: 'infonomic-alert-secondary',
          noeffect: 'infonomic-alert-noeffect',
          success: 'infonomic-alert-success',
          info: 'infonomic-alert-info',
          warning: 'infonomic-alert-warning',
          danger: 'infonomic-alert-danger',
        },
      },
    },
    icon: {
      plainClass: 'infonomic-alert-icon',
      moduleClass: 'icon',
    },
    close: {
      plainClass: 'infonomic-alert-close',
      moduleClass: 'close',
    },
    header: {
      plainClass: 'infonomic-alert-header',
      moduleClass: 'header',
    },
    title: {
      plainClass: 'infonomic-alert-title',
      moduleClass: 'title',
    },
    content: {
      plainClass: 'infonomic-alert-content',
      moduleClass: 'content',
    },
  },
} as const satisfies ComponentContract
