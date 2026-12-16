import type React from 'react'

import { cardClasses } from '@infonomic/uikit/classes/card'
import { Card } from '@infonomic/uikit/react'
import cx from 'clsx'

import styles from './kit.module.css'

export interface DemoPanelProps {
  /** The panel's id, for links such as `/kit#tabs`. */
  id: string
  title: string
  description: string
  /**
   * How many grid columns the panel takes: two where there is room (`wide`),
   * or every column (`full`, for tables and code).
   */
  span?: 'wide' | 'full'
  children: React.ReactNode
}

/**
 * One demo on the Kit page: a uikit Card with a title, a line about what the
 * demo shows, and a stage for the components.
 */
export function DemoPanel({ id, title, description, span, children }: DemoPanelProps) {
  return (
    <Card
      render={<section />}
      id={id}
      aria-labelledby={`${id}-title`}
      className={cx(
        styles.panel,
        span === 'wide' && styles['panel-wide'],
        span === 'full' && styles['panel-full']
      )}
    >
      <Card.Header>
        {/* Card.Title and Card.Description render divs: use their classes on a heading and a paragraph. */}
        <h2 id={`${id}-title`} className={cardClasses.title}>
          {title}
        </h2>
        <p className={cardClasses.description}>{description}</p>
      </Card.Header>
      <Card.Content className={styles.stage}>{children}</Card.Content>
    </Card>
  )
}
