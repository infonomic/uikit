import type { ComponentContract } from '../../components/@types/contract.js'

export const timelineContract = {
  name: 'Timeline',
  module: 'widgets/timeline/timeline.module.css',
  parts: {
    wrapper: {
      plainClass: 'infonomic-timeline',
      moduleClass: 'timeline',
    },
    root: {
      plainClass: 'infonomic-timeline-root',
      moduleClass: 'timeline-root',
    },
    item: {
      plainClass: 'infonomic-timeline-item',
      moduleClass: 'timeline-item',
    },
    icon: {
      plainClass: 'infonomic-timeline-icon',
      moduleClass: 'timeline-icon',
    },
    heading: {
      plainClass: 'infonomic-timeline-heading',
      moduleClass: 'timeline-heading',
    },
    date: {
      plainClass: 'infonomic-timeline-date',
      moduleClass: 'timeline-date',
    },
    content: {
      plainClass: 'infonomic-timeline-content',
      moduleClass: 'timeline-content',
    },
  },
} as const satisfies ComponentContract
