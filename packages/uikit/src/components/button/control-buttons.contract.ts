import type { ComponentContract } from '../@types/contract.js'

/** Shared by the stop, play and directional buttons. */
const size = {
  xs: 'infonomic-control-button-xs',
  sm: 'infonomic-control-button-sm',
  md: 'infonomic-control-button-md',
  lg: 'infonomic-control-button-lg',
  xl: 'infonomic-control-button-xl',
} as const

export const controlButtonsContract = {
  name: 'ControlButtons',
  module: 'components/button/control-buttons.module.css',
  parts: {
    stop: {
      plainClass: 'infonomic-stop-button',
      moduleClass: 'stop-button',
      modifiers: {
        size,
      },
    },
    play: {
      plainClass: 'infonomic-play-button',
      moduleClass: 'play-button',
      modifiers: { size },
    },
    directional: {
      plainClass: 'infonomic-directional-button',
      moduleClass: 'directional-button',
      modifiers: {
        size,
        direction: {
          up: 'infonomic-directional-button-up',
          down: 'infonomic-directional-button-down',
          left: 'infonomic-directional-button-left',
          right: 'infonomic-directional-button-right',
        },
      },
    },
    icon: {
      plainClass: 'infonomic-control-button-icon',
      moduleClass: 'icon',
    },
  },
} as const satisfies ComponentContract
