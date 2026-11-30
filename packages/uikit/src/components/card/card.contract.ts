import type { ComponentContract } from '../@types/contract.js'

export const cardContract = {
  name: 'Card',
  module: 'components/card/card.module.css',
  parts: {
    root: {
      description:
        'The card surface. A `<div>`, or a link when the whole card is one target; `card-hover` changes its background colour on hover, with a transition.',
      plainClass: 'infonomic-card',
      moduleClass: 'card',
      modifiers: {
        hover: {
          'card-hover': 'infonomic-card-hover',
        },
      },
    },
    header: {
      description: 'The top of the card: the title and the description.',
      plainClass: 'infonomic-card-header',
      moduleClass: 'card-header',
    },
    title: {
      description: 'The heading of the card.',
      plainClass: 'infonomic-card-title',
      moduleClass: 'card-title',
    },
    description: {
      description: 'Secondary text under the title.',
      plainClass: 'infonomic-card-description',
      moduleClass: 'card-description',
    },
    content: {
      description: 'The body of the card.',
      plainClass: 'infonomic-card-content',
      moduleClass: 'card-content',
    },
    footer: {
      description: 'The bottom row, usually actions.',
      plainClass: 'infonomic-card-footer',
      moduleClass: 'card-footer',
    },
  },
} as const satisfies ComponentContract
