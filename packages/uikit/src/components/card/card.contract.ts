import type { ComponentContract } from '../@types/contract.js'

export const cardContract = {
  name: 'Card',
  module: 'components/card/card.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-card',
      moduleClass: 'card',
      modifiers: {
        hover: {
          'card-hover': 'infonomic-card-hover',
        },
      },
    },
    header: {
      plainClass: 'infonomic-card-header',
      moduleClass: 'card-header',
    },
    title: {
      plainClass: 'infonomic-card-title',
      moduleClass: 'card-title',
    },
    description: {
      plainClass: 'infonomic-card-description',
      moduleClass: 'card-description',
    },
    content: {
      plainClass: 'infonomic-card-content',
      moduleClass: 'card-content',
    },
    footer: {
      plainClass: 'infonomic-card-footer',
      moduleClass: 'card-footer',
    },
  },
} as const satisfies ComponentContract
