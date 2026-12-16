import { useState } from 'react'

import {
  Button,
  CloseIcon,
  Drawer,
  DrawerProvider,
  Dropdown,
  IconButton,
  Modal,
  ToastProvider,
  ToastViewport,
  Tooltip,
  useModal,
  useToastManager,
} from '@infonomic/uikit/react'

import { DemoPanel } from '../demo-panel'
import styles from '../kit.module.css'

export function ModalDemo() {
  const { isOpen, setIsOpen, onDismiss } = useModal()
  return (
    <DemoPanel
      id="modal"
      title="Modal"
      description="Base UI's Dialog with the kit's Modal anatomy. Escape or an outside press closes it."
    >
      <Button variant="outlined" onClick={() => setIsOpen(true)}>
        Open a modal
      </Button>
      <Modal isOpen={isOpen} onDismiss={onDismiss} closeOnOverlayClick>
        <Modal.Container style={{ maxWidth: '32rem' }}>
          <Modal.Header>
            <h3>Styled by @infonomic/uikit</h3>
            <IconButton aria-label="Close" size="xs" onClick={() => setIsOpen(false)}>
              <CloseIcon width="16px" height="16px" />
            </IconButton>
          </Modal.Header>
          <Modal.Content>
            <p>Base UI handles focus, Escape and outside presses; the Modal classes draw it.</p>
          </Modal.Content>
          <Modal.Actions>
            <Button size="sm" variant="outlined" intent="noeffect" onClick={() => setIsOpen(false)}>
              Close
            </Button>
          </Modal.Actions>
        </Modal.Container>
      </Modal>
    </DemoPanel>
  )
}

// The fixed AppBar's height (--app-bar-height in app-bar.module.css). That
// variable is scoped to the bar, so it can't reach the drawer's portal.
const APP_BAR_HEIGHT = '38px'

export function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return (
    <DemoPanel
      id="drawer"
      title="Drawer"
      description="A panel from the right edge. Close it with its button, Escape or an outside press."
    >
      <DrawerProvider>
        <Button variant="outlined" onClick={() => setOpen(true)}>
          Open the drawer
        </Button>
        {/* Offset below the AppBar, so the top close button isn't hidden under it. */}
        <Drawer
          id="kit-drawer"
          isOpen={open}
          onDismiss={() => setOpen(false)}
          closeOnOverlayClick
          topOffset={APP_BAR_HEIGHT}
        >
          <Drawer.Container>
            <Drawer.TopActions>
              <IconButton aria-label="Close" size="xs" onClick={() => setOpen(false)}>
                <CloseIcon width="14px" height="14px" />
              </IconButton>
            </Drawer.TopActions>
            <Drawer.Header>
              <h2>Settings</h2>
            </Drawer.Header>
            <Drawer.Content>
              <p>
                Base UI's Drawer owns focus and dismissal; the kit's Drawer classes draw the panel.
              </p>
            </Drawer.Content>
          </Drawer.Container>
        </Drawer>
      </DrawerProvider>
    </DemoPanel>
  )
}

const menu = [
  [
    { value: 'new', label: 'New file' },
    { value: 'duplicate', label: 'Duplicate' },
    { value: 'rename', label: 'Rename', disabled: true },
  ],
  [{ value: 'delete', label: 'Delete' }],
] as const

export function DropdownDemo() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <DemoPanel
      id="dropdown"
      title="Dropdown"
      description="Base UI's Menu with the kit's dropdown classes. Arrow keys, typeahead and a disabled item."
    >
      <Dropdown.Root modal={false}>
        <Dropdown.Trigger render={<Button variant="outlined" size="sm" />}>
          File actions
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content align="start" sideOffset={6}>
            {menu.map((group, index) => [
              index > 0 && <Dropdown.Separator key={`separator-${group[0].value}`} />,
              ...group.map((item) => (
                <Dropdown.Item
                  key={item.value}
                  disabled={'disabled' in item && item.disabled}
                  onClick={() => setPicked(item.label)}
                >
                  {item.label}
                </Dropdown.Item>
              )),
            ])}
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
      <p className={styles.note} aria-live="polite">
        {picked === null ? 'Nothing picked yet.' : `Picked: ${picked}`}
      </p>
    </DemoPanel>
  )
}

const tools = [
  { id: 'bold', label: 'Bold', glyph: 'B', side: 'top' },
  { id: 'italic', label: 'Italic', glyph: 'I', side: 'bottom' },
  { id: 'underline', label: 'Underline', glyph: 'U', side: 'right' },
] as const

export function TooltipDemo() {
  return (
    <DemoPanel
      id="tooltip"
      title="Tooltip"
      description="Hover or focus a button. Each tooltip opens on its own side."
    >
      <div className={styles.row}>
        {tools.map((tool) => (
          <Tooltip key={tool.id} text={tool.label} side={tool.side}>
            <Button
              variant="outlined"
              size="sm"
              aria-label={tool.label}
              className={styles['tool-button']}
            >
              {tool.glyph}
            </Button>
          </Tooltip>
        ))}
      </div>
    </DemoPanel>
  )
}

const toasts = {
  success: { title: 'Saved', description: 'Your changes are safe.' },
  info: { title: 'Heads up', description: 'A new version of the kit is out.' },
  warning: { title: 'Almost full', description: 'The demo storage is at 90%.' },
  danger: { title: 'Upload failed', description: 'The file was larger than 10 MB.' },
} as const

type ToastIntent = keyof typeof toasts

function ToastButtons() {
  const manager = useToastManager()
  return (
    <div className={styles.row}>
      {(Object.keys(toasts) as ToastIntent[]).map((intent) => (
        <Button
          key={intent}
          intent={intent}
          variant="outlined"
          size="sm"
          onClick={() =>
            manager.add({
              ...toasts[intent],
              data: { intent, iconType: intent, icon: true, close: true },
            })
          }
        >
          {toasts[intent].title}
        </Button>
      ))}
    </div>
  )
}

/** The provider is inside the demo, so nothing above it needs one. */
export function ToastDemo() {
  return (
    <DemoPanel
      id="toast"
      title="Toast"
      description="Each button posts a toast. Hover the stack to pause the timers; swipe or press close to dismiss."
    >
      <ToastProvider limit={3}>
        <ToastButtons />
        <ToastViewport />
      </ToastProvider>
    </DemoPanel>
  )
}
