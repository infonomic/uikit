import type { ComponentContract } from '../components/@types/contract.js'

export const loaderSpinnerContract = {
  name: 'LoaderSpinner',
  module: 'loaders/spinner.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-loader-spinner',
      moduleClass: 'loader-spinner',
      themingVariables: ['--loader-spinner-size', '--loader-spinner-color'],
    },
    blade: {
      plainClass: 'infonomic-loader-spinner-blade',
      moduleClass: 'loader-spinner-blade',
    },
    bladeInner: {
      plainClass: 'infonomic-loader-spinner-blade-inner',
      moduleClass: 'loader-spinner-blade-inner',
    },
  },
} as const satisfies ComponentContract
