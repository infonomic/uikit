import { useState } from 'react'

import { Accordion, Button, ChevronDownIcon, Tabs } from '@infonomic/uikit/react'

import { DemoPanel } from '../demo-panel'
import styles from '../kit.module.css'

const variants = ['filled', 'filled-weak', 'outlined', 'gradient', 'text'] as const
const intents = [
  'primary',
  'secondary',
  'noeffect',
  'success',
  'info',
  'warning',
  'danger',
] as const
const sizes = ['sm', 'md', 'lg'] as const

/** Every button variant, intent and size. */
export function ButtonDemo() {
  return (
    <DemoPanel
      id="button"
      span="wide"
      title="Button"
      description="Variants, intents and sizes. Variant and intent are separate axes: swap either without touching the other."
    >
      <div className={styles.row} role="group" aria-label="Variants">
        {variants.map((variant) => (
          <Button key={variant} variant={variant} size="sm">
            {variant}
          </Button>
        ))}
      </div>
      <div className={styles.row} role="group" aria-label="Intents">
        {intents.map((intent) => (
          <Button key={intent} intent={intent} size="sm">
            {intent}
          </Button>
        ))}
      </div>
      <div className={styles.row} role="group" aria-label="Sizes">
        {sizes.map((size) => (
          <Button key={size} variant="outlined" size={size}>
            {size}
          </Button>
        ))}
      </div>
      <div className={styles.row}>
        <Button size="sm" disabled>
          Disabled
        </Button>
      </div>
    </DemoPanel>
  )
}

const tabs = [
  {
    value: 'behaviour',
    label: 'Behaviour',
    body: 'Base UI owns the ids, ARIA, roving focus and arrow keys, and reports state as data attributes such as data-active and data-hidden.',
  },
  {
    value: 'styles',
    label: 'Styles',
    body: 'The kit supplies the classes and the stylesheets that read those attributes, through CSS modules with a plain infonomic-* hook on every part.',
  },
  {
    value: 'layers',
    label: 'Layers',
    body: 'Kit, host and override rules sit in named cascade layers, so a host restyle wins without raising specificity.',
  },
] as const

export function TabsDemo() {
  const [tab, setTab] = useState<string>('behaviour')
  return (
    <DemoPanel
      id="tabs"
      title="Tabs"
      description="Arrow keys move between tabs. Each tab is drawn as a uikit Button."
    >
      <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
        <Tabs.List>
          {tabs.map((each) => (
            <Tabs.Trigger key={each.value} value={each.value} render={<Button size="sm" />}>
              {each.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {tabs.map((each) => (
          <Tabs.Content key={each.value} value={each.value}>
            <p>{each.body}</p>
          </Tabs.Content>
        ))}
      </Tabs>
    </DemoPanel>
  )
}

const questions = [
  {
    value: 'react',
    title: 'Does a non-React host ship React?',
    answer: 'No. The classes/* and css/* entries import only their class map and stylesheet.',
  },
  {
    value: 'dark',
    title: 'How does dark mode work?',
    answer:
      'The kit reads a .dark class on <html>. The theme provider sets it from the saved choice, and the Dark · Light switch in the bar changes it.',
  },
  {
    value: 'restyle',
    title: 'Can the host restyle a kit component?',
    answer: 'Yes: target the plain infonomic-* hooks from the overrides layer.',
  },
] as const

export function AccordionDemo() {
  return (
    <DemoPanel
      id="accordion"
      title="Accordion"
      description="One question open at a time. The panel height animates from a kit variable."
    >
      <Accordion.Root className={styles.accordion}>
        {questions.map((question) => (
          <Accordion.Item key={question.value} value={question.value}>
            <Accordion.Header>
              <Accordion.Trigger>
                <span>{question.title}</span>
                <ChevronDownIcon className={styles['accordion-chevron']} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel>
              <p>{question.answer}</p>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </DemoPanel>
  )
}
