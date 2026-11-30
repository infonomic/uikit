import type { ComponentContract } from '../@types/contract.js'

export const alertContract = {
  name: 'Alert',
  module: 'components/notifications/alert.module.css',
  parts: {
    root: {
      description:
        'The alert box. The intent sets its colours; `fade` runs while it is being dismissed.',
      plainClass: 'infonomic-alert',
      moduleClass: 'alert',
      modifiers: {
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
    withTitle: {
      description:
        'Wraps the header and the content when the alert has a title, stacking them. Inside the root.',
      plainClass: 'infonomic-alert-with-title',
      moduleClass: 'alert-with-title',
    },
    icon: {
      description: 'The status icon.',
      plainClass: 'infonomic-alert-icon',
      moduleClass: 'icon',
    },
    close: {
      description: 'The dismiss button. A Button with one more hook.',
      plainClass: 'infonomic-alert-close',
      moduleClass: 'close',
    },
    header: {
      description: 'The first row of an alert that has a title: icon, title and close button.',
      plainClass: 'infonomic-alert-header',
      moduleClass: 'header',
    },
    title: {
      description: 'The title text.',
      plainClass: 'infonomic-alert-title',
      moduleClass: 'title',
    },
    content: {
      description: 'The message.',
      plainClass: 'infonomic-alert-content',
      moduleClass: 'content',
    },
  },
} as const satisfies ComponentContract
