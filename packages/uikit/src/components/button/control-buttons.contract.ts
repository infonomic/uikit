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
      description: 'A round stop button, for media or a carousel. A native `<button>`.',
      plainClass: 'infonomic-stop-button',
      moduleClass: 'stop-button',
      modifiers: {
        size,
      },
    },
    play: {
      description: 'A round play button. A native `<button>`.',
      plainClass: 'infonomic-play-button',
      moduleClass: 'play-button',
      modifiers: { size },
    },
    directional: {
      description: 'A round arrow button. The direction class turns the arrow.',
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
      description: 'The SVG inside a button. The adapter supplies the markup.',
      plainClass: 'infonomic-control-button-icon',
      moduleClass: 'icon',
    },
  },
} as const satisfies ComponentContract
