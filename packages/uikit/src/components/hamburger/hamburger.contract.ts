import type { ComponentContract } from '../@types/contract.js'

export const hamburgerContract = {
  name: 'Hamburger',
  module: 'components/hamburger/hamburger.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-hamburger',
      moduleClass: 'hamburger',
      modifiers: {
        state: {
          open: 'infonomic-hamburger-open',
        },
        tone: {
          onDark: 'infonomic-hamburger-on-dark',
          onLight: 'infonomic-hamburger-on-light',
        },
      },
    },
    box: {
      plainClass: 'infonomic-hamburger-box',
      moduleClass: 'box',
    },
    inner: {
      plainClass: 'infonomic-hamburger-inner',
      moduleClass: 'inner',
    },
  },
} as const satisfies ComponentContract
