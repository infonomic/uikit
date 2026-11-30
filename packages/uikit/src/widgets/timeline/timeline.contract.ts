import type { ComponentContract } from '../../components/@types/contract.js'

export const timelineContract = {
  name: 'Timeline',
  module: 'widgets/timeline/timeline.module.css',
  parts: {
    wrapper: {
      description: 'The outer box of a timeline.',
      plainClass: 'infonomic-timeline',
      moduleClass: 'timeline',
    },
    root: {
      description: 'The list of events: an `<ol>` with the line down its side.',
      plainClass: 'infonomic-timeline-root',
      moduleClass: 'timeline-root',
    },
    item: {
      description: 'One event: an `<li>`.',
      plainClass: 'infonomic-timeline-item',
      moduleClass: 'timeline-item',
    },
    icon: {
      description: 'The marker of an event, on the line.',
      plainClass: 'infonomic-timeline-icon',
      moduleClass: 'timeline-icon',
    },
    heading: {
      description: 'The title of an event.',
      plainClass: 'infonomic-timeline-heading',
      moduleClass: 'timeline-heading',
    },
    date: {
      description: 'The date of an event: a `<time>`.',
      plainClass: 'infonomic-timeline-date',
      moduleClass: 'timeline-date',
    },
    content: {
      description: 'The description of an event.',
      plainClass: 'infonomic-timeline-content',
      moduleClass: 'timeline-content',
    },
  },
} as const satisfies ComponentContract
