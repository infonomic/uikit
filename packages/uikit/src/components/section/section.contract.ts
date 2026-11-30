import type { ComponentContract } from '../@types/contract.js'

export const sectionContract = {
  name: 'Section',
  module: 'components/section/section.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-section',
      moduleClass: 'section',
    },
  },
} as const satisfies ComponentContract
