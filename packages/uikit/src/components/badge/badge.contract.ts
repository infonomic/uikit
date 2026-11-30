import type { ComponentContract } from '../@types/contract.js'

export const badgeContract = {
  name: 'Badge',
  module: 'components/badge/badge.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-badge',
      moduleClass: 'badge',
      modifiers: {
        intent: {
          primary: 'infonomic-badge-primary',
          secondary: 'infonomic-badge-secondary',
          noeffect: 'infonomic-badge-noeffect',
          success: 'infonomic-badge-success',
          info: 'infonomic-badge-info',
          warning: 'infonomic-badge-warning',
          danger: 'infonomic-badge-danger',
        },
      },
    },
  },
} as const satisfies ComponentContract
