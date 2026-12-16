import { useState } from 'react'

import {
  Alert,
  Avatar,
  Badge,
  Chip,
  LoaderEllipsis,
  LoaderRing,
  LoaderSpinner,
  ScrollArea,
  Shimmer,
  Table,
} from '@infonomic/uikit/react'

import { DemoPanel } from '../demo-panel'
import styles from '../kit.module.css'

const intents = [
  'primary',
  'secondary',
  'noeffect',
  'success',
  'info',
  'warning',
  'danger',
] as const

/** A badge per intent. */
export function BadgeDemo() {
  return (
    <DemoPanel id="badge" title="Badge" description="A short label or count, one per intent.">
      <div className={styles.row}>
        {intents.map((intent) => (
          <Badge key={intent} intent={intent}>
            {intent}
          </Badge>
        ))}
      </div>
      {/* Badge renders a div, so its line is a div rather than a paragraph. */}
      <div>
        Inbox{' '}
        <Badge intent="danger" aria-label="12 unread">
          12
        </Badge>
      </div>
    </DemoPanel>
  )
}

const filters = [
  { id: 'headless', label: 'Headless', intent: 'primary' },
  { id: 'typed', label: 'Typed', intent: 'info' },
  { id: 'tested', label: 'Tested', intent: 'success' },
  { id: 'layered', label: 'Layered', intent: 'warning' },
] as const

/** Filter chips and a line naming the selected ones. */
export function ChipDemo() {
  const [selected, setSelected] = useState<string[]>(['headless'])
  return (
    <DemoPanel
      id="chip"
      title="Chip"
      description="Selectable filter chips. Selected chips are filled."
    >
      <div className={styles.row} role="group" aria-label="Filters">
        {filters.map((filter) => (
          <Chip
            key={filter.id}
            variant="selectable"
            size="sm"
            intent={filter.intent}
            selected={selected.includes(filter.id)}
            onToggle={(pressed: boolean) =>
              setSelected((current) =>
                pressed ? [...current, filter.id] : current.filter((id) => id !== filter.id)
              )
            }
          >
            {filter.label}
          </Chip>
        ))}
      </div>
      <p className={styles.note} aria-live="polite">
        {selected.length === 0 ? 'No filters selected.' : `Selected: ${selected.join(', ')}`}
      </p>
    </DemoPanel>
  )
}

// An inline picture, so the demo makes no network request.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="26" r="11" fill="#fff" fill-opacity=".9"/><path d="M12 60c3-12 11-18 20-18s17 6 20 18z" fill="#fff" fill-opacity=".9"/></svg>'
)}`

const people = [
  { id: 'picture', name: 'Ada Lovelace', initials: 'AL', src: picture },
  { id: 'initials', name: 'Grace Hopper', initials: 'GH' },
  { id: 'broken', name: 'Alan Turing', initials: 'AT', src: 'data:image/png;base64,' },
] as const

/** A loaded picture, initials with no picture, and initials for a broken one. */
export function AvatarDemo() {
  return (
    <DemoPanel
      id="avatar"
      title="Avatar"
      description="A loaded picture, initials with no picture, and initials for a broken one."
    >
      <div className={styles.row}>
        {people.map(({ id, name, ...person }) => (
          // The Avatar root fills its box, so a wrapper sizes it.
          <span key={id} className={styles.avatar}>
            <Avatar alt={name} {...person} />
          </span>
        ))}
      </div>
    </DemoPanel>
  )
}

const alerts = [
  { intent: 'info', body: 'A new version of the kit is available.' },
  { intent: 'success', title: 'Saved', body: 'Your changes were saved.' },
  { intent: 'warning', body: 'Layer order must be declared before any rule.' },
  { intent: 'danger', title: 'Build failed', body: 'Two type errors in src/site.ts.' },
] as const

/** One alert per intent, with and without a title. */
export function AlertDemo() {
  return (
    <DemoPanel
      id="alert"
      span="wide"
      title="Alert"
      description="An inline notice per intent, with an icon and an optional title."
    >
      <div className={styles.stack}>
        {alerts.map((alert) => (
          <Alert
            key={alert.intent}
            intent={alert.intent}
            title={'title' in alert ? alert.title : undefined}
            icon
            close={false}
          >
            {alert.body}
          </Alert>
        ))}
      </div>
    </DemoPanel>
  )
}

/** The three loaders, sized and coloured by props, and a shimmer. */
export function LoadersDemo() {
  return (
    <DemoPanel
      id="loaders"
      title="Loaders"
      description="Ring, ellipsis and spinner, sized and coloured by props; then a shimmer."
    >
      <div className={`${styles.row} ${styles.loaders}`}>
        <LoaderRing size={32} color="var(--primary)" />
        <LoaderEllipsis size={40} color="var(--foreground)" />
        <LoaderSpinner size={28} color="var(--muted)" />
      </div>
      <div className={styles.shimmer} aria-hidden="true">
        <Shimmer variant="circular" width="40px" height="40px" />
        <Shimmer variant="text" width="100%" lines={2} />
      </div>
    </DemoPanel>
  )
}

const components = [
  'Accordion',
  'Alert',
  'Autocomplete',
  'Avatar',
  'Badge',
  'Button',
  'ButtonGroup',
  'Calendar',
  'Card',
  'Checkbox',
  'CheckboxGroup',
  'Chip',
  'ComboButton',
  'Container',
  'CopyButton',
  'DatePicker',
  'Drawer',
  'Dropdown',
  'Hamburger',
  'IconButton',
  'Input',
  'InputPassword',
  'Modal',
  'Pagination',
  'RadioGroup',
  'ScrollArea',
  'ScrollToTop',
  'Search',
  'Section',
  'Select',
  'Shimmer',
  'Table',
  'Tabs',
  'TextArea',
  'Timeline',
  'Toast',
  'Tooltip',
]

export function ScrollAreaDemo() {
  return (
    <DemoPanel
      id="scroll-area"
      title="Scroll area"
      description="Custom scrollbars over a native scroller, listing the kit's React components."
    >
      <ScrollArea className={styles['scroll-area']}>
        <ul className={styles['scroll-list']}>
          {components.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </ScrollArea>
    </DemoPanel>
  )
}

// The panels on this page: the kit component each one shows, and where it lives.
const panels = [
  { name: 'Button', react: 'Button', source: 'components/button' },
  { name: 'Tabs', react: 'Tabs', source: 'components/tabs' },
  { name: 'Accordion', react: 'Accordion', source: 'components/accordion' },
  { name: 'Input', react: 'Input', source: 'components/inputs' },
  { name: 'Text area', react: 'TextArea', source: 'components/inputs' },
  { name: 'Checkbox', react: 'Checkbox', source: 'components/inputs' },
  { name: 'Radio group', react: 'RadioGroup, RadioGroupItem', source: 'components/inputs' },
  { name: 'Select', react: 'Select', source: 'components/inputs' },
  { name: 'Modal', react: 'Modal, useModal', source: 'widgets/modal' },
  { name: 'Drawer', react: 'Drawer, DrawerProvider', source: 'widgets/drawer' },
  { name: 'Dropdown', react: 'Dropdown', source: 'components/dropdown' },
  { name: 'Tooltip', react: 'Tooltip', source: 'components/tooltip' },
  { name: 'Toast', react: 'ToastProvider, ToastViewport', source: 'components/notifications' },
  { name: 'Badge', react: 'Badge', source: 'components/badge' },
  { name: 'Chip', react: 'Chip', source: 'components/chips' },
  { name: 'Avatar', react: 'Avatar', source: 'components/avatar' },
  { name: 'Alert', react: 'Alert', source: 'components/notifications' },
  { name: 'Loaders', react: 'LoaderRing, LoaderEllipsis, LoaderSpinner', source: 'loaders' },
  { name: 'Scroll area', react: 'ScrollArea', source: 'components/scroll-area' },
  { name: 'Table', react: 'Table', source: 'components/table' },
  { name: 'Code', react: 'Tabs, CopyButton', source: 'components/button' },
] as const

export function TableDemo() {
  return (
    <DemoPanel
      id="table"
      span="full"
      title="Table"
      description="Each panel on this page: the kit component it shows and where its source lives."
    >
      <Table.Container>
        <Table>
          <caption className="sr-only">The panels on this page and their kit components</caption>
          <Table.Header>
            <Table.Row>
              <Table.HeadingCell scope="col">Panel</Table.HeadingCell>
              <Table.HeadingCell scope="col">@infonomic/uikit/react</Table.HeadingCell>
              <Table.HeadingCell scope="col">packages/uikit/src</Table.HeadingCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {panels.map((panel) => (
              <Table.Row key={panel.name}>
                <Table.HeadingCell scope="row">{panel.name}</Table.HeadingCell>
                <Table.Cell>
                  <code>{panel.react}</code>
                </Table.Cell>
                <Table.Cell>
                  <code>{panel.source}</code>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={3}>{panels.length} panels</Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table>
      </Table.Container>
    </DemoPanel>
  )
}
