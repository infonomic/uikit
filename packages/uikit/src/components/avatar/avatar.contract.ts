import type { ComponentContract } from '../@types/contract.js'

export const avatarContract = {
  name: 'Avatar',
  module: 'components/avatar/avatar.module.css',
  parts: {
    root: {
      plainClass: 'infonomic-avatar-root',
      moduleClass: 'avatar-root',
    },
    image: {
      plainClass: 'infonomic-avatar-image',
      moduleClass: 'avatar-image',
    },
    fallback: {
      plainClass: 'infonomic-avatar-fallback',
      moduleClass: 'avatar-fallback',
    },
    text: {
      plainClass: 'infonomic-avatar-text',
      moduleClass: 'avatar-text',
    },
  },
} as const satisfies ComponentContract
