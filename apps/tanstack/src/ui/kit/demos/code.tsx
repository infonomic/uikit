import { useState } from 'react'

import { Button, CopyButton, Tabs } from '@infonomic/uikit/react'

import { DemoPanel } from '../demo-panel'
import panelSource from '../demo-panel.tsx?raw'
import styles from '../kit.module.css'
import stylesSource from '../kit.module.css?raw'
import masonrySource from '../use-masonry.ts?raw'
import actionsSource from './actions.tsx?raw'

// Real files from this app, read at build time.
const files = [
  { value: 'actions', label: 'demos/actions.tsx', source: actionsSource },
  { value: 'panel', label: 'demo-panel.tsx', source: panelSource },
  { value: 'masonry', label: 'use-masonry.ts', source: masonrySource },
  { value: 'styles', label: 'kit.module.css', source: stylesSource },
] as const

export function CodeDemo() {
  const [file, setFile] = useState<string>('actions')
  return (
    <DemoPanel
      id="code"
      span="full"
      title="Code"
      description="The source of this page: the Button, Tabs and Accordion demos, the panel, the masonry hook and the page styles."
    >
      <Tabs
        value={file}
        onValueChange={(value) => setFile(String(value))}
        className={styles['code-tabs']}
      >
        <Tabs.List>
          {files.map((each) => (
            <Tabs.Trigger key={each.value} value={each.value} render={<Button size="sm" />}>
              {each.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {files.map((each) => (
          <Tabs.Content key={each.value} value={each.value}>
            <div className={styles.code}>
              <CopyButton
                text={each.source}
                variant="text"
                intent="noeffect"
                containerClassName={styles['code-copy']}
              />
              <pre>
                <code>{each.source}</code>
              </pre>
            </div>
          </Tabs.Content>
        ))}
      </Tabs>
    </DemoPanel>
  )
}
