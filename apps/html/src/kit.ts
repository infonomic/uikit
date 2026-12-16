// The Kit page's behaviour: nothing but the state attributes the kit's
// stylesheets read, written by hand. A real page would use a behaviour library
// for focus trapping and the rest; this is enough to show every state styled.

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector)
const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
]

/** Runs `fn` after the browser has painted the current state. */
const afterPaint = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn))

/** Sets or removes a boolean attribute. */
const flag = (element: Element, name: string, on: boolean) =>
  on ? element.setAttribute(name, '') : element.removeAttribute(name)

// ---------------------------------------------------------------------------
// Theme: the kit reads `.dark` on <html>. The head script sets it first.

const themeToggle = $<HTMLButtonElement>('#theme-toggle')
const showTheme = () => {
  const dark = document.documentElement.classList.contains('dark')
  if (themeToggle == null) return
  themeToggle.textContent = dark ? 'Light' : 'Dark'
  themeToggle.setAttribute('aria-pressed', String(dark))
  themeToggle.setAttribute(
    'aria-label',
    dark ? 'Switch to the light theme' : 'Switch to the dark theme'
  )
}
themeToggle?.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark')
  localStorage.setItem('kit-theme', dark ? 'dark' : 'light')
  showTheme()
})
showTheme()

// ---------------------------------------------------------------------------
// Masonry: CSS can't pack the grid yet without `display: grid-lanes`, so the
// grid gets 4px rows (see `.kit-grid[data-masonry]`) and each panel spans as
// many as its height needs, re-measured whenever it changes size.

const grid = $('#kit-grid')
if (grid != null) {
  const span = (panel: HTMLElement) => {
    const row = Number.parseFloat(getComputedStyle(grid).gridAutoRows)
    const gap = Number.parseFloat(getComputedStyle(panel).marginBottom) || 0
    if (!(row > 0)) return
    panel.style.gridRowEnd = `span ${Math.ceil((panel.getBoundingClientRect().height + gap) / row)}`
  }
  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) span(entry.target as HTMLElement)
  })
  grid.dataset.masonry = ''
  for (const panel of grid.children) resize.observe(panel)
}

// ---------------------------------------------------------------------------
// Tabs: aria-selected and a roving tabindex on the tabs, data-hidden on the
// panels that are not shown. Arrow keys, Home and End move and select.

for (const list of $$('.kit-tabs [role="tablist"]')) {
  const tabs = $$<HTMLButtonElement>('[role="tab"]', list)
  const select = (tab: HTMLButtonElement, focus: boolean) => {
    for (const each of tabs) {
      const selected = each === tab
      each.setAttribute('aria-selected', String(selected))
      each.tabIndex = selected ? 0 : -1
      flag(each, 'data-active', selected)
      const panel = document.getElementById(each.getAttribute('aria-controls') ?? '')
      if (panel != null) {
        panel.hidden = !selected
        flag(panel, 'data-hidden', !selected)
      }
    }
    if (focus) tab.focus()
  }
  list.addEventListener('click', (event) => {
    const tab = (event.target as Element).closest<HTMLButtonElement>('[role="tab"]')
    if (tab != null) select(tab, false)
  })
  list.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tabs.length - 1
              : -1
    if (next < 0) return
    event.preventDefault()
    select(tabs[next], true)
  })
}

// ---------------------------------------------------------------------------
// Accordion: one item open at a time. The kit animates the panel between
// `--accordion-panel-height` and zero, so the script publishes the measured
// height and sets `data-starting-style` for an open's first frame and
// `data-ending-style` while it closes.

for (const root of $$('.kit-accordion')) {
  const triggers = $$<HTMLButtonElement>('.infonomic-accordion-trigger', root)
  const panelOf = (trigger: HTMLButtonElement) =>
    document.getElementById(trigger.getAttribute('aria-controls') ?? '') as HTMLElement

  const open = (trigger: HTMLButtonElement) => {
    const panel = panelOf(trigger)
    trigger.setAttribute('aria-expanded', 'true')
    flag(trigger, 'data-panel-open', true)
    panel.removeAttribute('data-ending-style')
    panel.hidden = false
    panel.style.setProperty('--accordion-panel-height', `${panel.scrollHeight}px`)
    panel.setAttribute('data-starting-style', '')
    afterPaint(() => panel.removeAttribute('data-starting-style'))
  }

  const close = (trigger: HTMLButtonElement) => {
    const panel = panelOf(trigger)
    trigger.setAttribute('aria-expanded', 'false')
    flag(trigger, 'data-panel-open', false)
    panel.style.setProperty('--accordion-panel-height', `${panel.scrollHeight}px`)
    panel.setAttribute('data-ending-style', '')
    panel.addEventListener(
      'transitionend',
      () => {
        // A later open removes the attribute: then the panel stays.
        if (!panel.hasAttribute('data-ending-style')) return
        panel.hidden = true
        panel.removeAttribute('data-ending-style')
      },
      { once: true }
    )
  }

  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      const wasOpen = trigger.getAttribute('aria-expanded') === 'true'
      for (const other of triggers) {
        if (other !== trigger && other.getAttribute('aria-expanded') === 'true') close(other)
      }
      wasOpen ? close(trigger) : open(trigger)
    })
  }
}

// ---------------------------------------------------------------------------
// Input: the email field is invalid until it holds an address.

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const email = $<HTMLInputElement>('#kit-email')
if (email != null) {
  const wrapper = email.closest('.infonomic-input-wrapper')
  const error = document.createElement('p')
  error.id = 'error-for-kit-email'
  error.className = 'infonomic-error-text infonomic-error-text-md'
  error.textContent = 'Enter an address like ada@example.com.'
  const check = () => {
    const invalid = email.value !== '' && !EMAIL.test(email.value)
    email.classList.toggle('infonomic-input-error', invalid)
    email.setAttribute('aria-invalid', String(invalid))
    if (invalid) {
      email.setAttribute('aria-describedby', error.id)
      if (!error.isConnected) wrapper?.append(error)
    } else {
      email.removeAttribute('aria-describedby')
      error.remove()
    }
  }
  $('#error-for-kit-email')?.remove()
  email.addEventListener('input', check)
  check()
}

// ---------------------------------------------------------------------------
// Text area: a running count, invalid past the limit.

const LIMIT = 140
const bio = $<HTMLTextAreaElement>('#kit-bio')
const bioHelp = $('#help-for-kit-bio')
if (bio != null && bioHelp != null) {
  const count = () => {
    const tooLong = bio.value.length > LIMIT
    bio.classList.toggle('infonomic-input-error', tooLong)
    bio.setAttribute('aria-invalid', String(tooLong))
    bioHelp.className = tooLong ? 'infonomic-error-text' : 'infonomic-help-text'
    bioHelp.textContent = tooLong
      ? `${bio.value.length} / ${LIMIT}: keep it to ${LIMIT} characters.`
      : `${bio.value.length} / ${LIMIT}`
  }
  bio.addEventListener('input', count)
  count()
}

// ---------------------------------------------------------------------------
// Checkboxes: buttons with role="checkbox". The root and its indicator carry
// data-checked, data-unchecked or data-indeterminate.

type Check = boolean | 'mixed'

const setCheck = (box: HTMLElement, state: Check) => {
  box.setAttribute('aria-checked', String(state))
  for (const element of [box, $('.infonomic-checkbox-indicator', box)]) {
    if (element == null) continue
    flag(element, 'data-checked', state === true)
    flag(element, 'data-unchecked', state === false)
    flag(element, 'data-indeterminate', state === 'mixed')
  }
}
const isChecked = (box: HTMLElement) => box.getAttribute('aria-checked') === 'true'

const parent = $('#kit-toppings-all')
const toppings = $$('[id^="kit-topping-"]')
const syncParent = () => {
  if (parent == null) return
  const ticked = toppings.filter(isChecked).length
  setCheck(parent, ticked === 0 ? false : ticked === toppings.length ? true : 'mixed')
}

for (const box of $$('button[role="checkbox"]:not([disabled])')) {
  box.addEventListener('click', () => {
    const next = !isChecked(box)
    setCheck(box, next)
    if (box === parent) for (const topping of toppings) setCheck(topping, next)
    else if (toppings.includes(box)) syncParent()
  })
}

// ---------------------------------------------------------------------------
// Radio group: buttons with role="radio" and a roving tabindex. The checked
// one carries data-checked and holds the indicator; arrow keys move and pick,
// skipping disabled options.

for (const group of $$('[role="radiogroup"]')) {
  const radios = $$<HTMLButtonElement>('button[role="radio"]', group)
  const enabled = () => radios.filter((radio) => !radio.disabled)

  const pick = (radio: HTMLButtonElement, focus: boolean) => {
    for (const each of radios) {
      const checked = each === radio
      each.setAttribute('aria-checked', String(checked))
      each.tabIndex = checked ? 0 : -1
      flag(each, 'data-checked', checked)
      flag(each, 'data-unchecked', !checked)
      const indicator = $('.infonomic-radio-group-indicator', each)
      if (checked && indicator == null) {
        const dot = document.createElement('span')
        dot.className = 'infonomic-radio-group-indicator'
        dot.setAttribute('data-checked', '')
        each.append(dot)
      } else if (!checked) {
        indicator?.remove()
      }
    }
    if (focus) radio.focus()
  }

  group.addEventListener('click', (event) => {
    const radio = (event.target as Element).closest<HTMLButtonElement>('button[role="radio"]')
    if (radio != null && !radio.disabled) pick(radio, false)
  })
  group.addEventListener('keydown', (event) => {
    const options = enabled()
    const index = options.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    const step =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? -1
          : 0
    if (step === 0) return
    event.preventDefault()
    pick(options[(index + step + options.length) % options.length], true)
  })

  const checked = radios.find((radio) => radio.getAttribute('aria-checked') === 'true')
  if (checked != null) pick(checked, false)
}

// ---------------------------------------------------------------------------
// Chips: a selected chip is filled and shows a check; an unselected one is
// outlined. The line under them names the selected ones.

const chipPanel = $('#chip')
if (chipPanel != null) {
  const chips = $$<HTMLButtonElement>('.infonomic-chip', chipPanel)
  const note = $('.kit-note', chipPanel)
  // The check icon of a chip selected in the markup, to clone for the others.
  const check = $('.infonomic-chip-icon-wrapper', chipPanel)?.cloneNode(true) as
    | HTMLElement
    | undefined
  const label = (chip: HTMLElement) => $('.infonomic-chip-label', chip)?.textContent ?? ''

  const show = () => {
    const selected = chips.filter((chip) => chip.getAttribute('aria-pressed') === 'true')
    if (note != null) {
      note.textContent =
        selected.length === 0
          ? 'No filters selected.'
          : `Selected: ${selected.map((chip) => label(chip).toLowerCase()).join(', ')}`
    }
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const pressed = chip.getAttribute('aria-pressed') !== 'true'
      chip.setAttribute('aria-pressed', String(pressed))
      chip.classList.toggle('infonomic-chip-filled', pressed)
      chip.classList.toggle('infonomic-chip-outlined', !pressed)
      const icon = $('.infonomic-chip-icon-wrapper', chip)
      if (pressed && icon == null && check != null) chip.prepend(check.cloneNode(true))
      if (!pressed) icon?.remove()
      show()
    })
  }
  show()
}

// ---------------------------------------------------------------------------
// Modal and drawer: shown and hidden with the transition attributes the kit's
// stylesheets read. Escape or a press on the backdrop closes either one, and
// focus goes back to the button that opened it.

interface Overlay {
  readonly open: () => void
  readonly close: () => void
  readonly isOpen: () => boolean
}

const overlays: Overlay[] = []

function overlay(
  root: HTMLElement | null,
  trigger: HTMLElement | null,
  dismiss: string,
  show: (parts: HTMLElement[]) => void,
  hide: (parts: HTMLElement[]) => void,
  duration: number
) {
  if (root == null || trigger == null) return
  const parts = $$(':scope > *', root)
  const dialog = $('[role="dialog"]', root)
  let timer = 0
  const api: Overlay = {
    isOpen: () => !root.hidden,
    open: () => {
      window.clearTimeout(timer)
      root.hidden = false
      show(parts)
      dialog?.focus()
    },
    close: () => {
      hide(parts)
      timer = window.setTimeout(() => {
        root.hidden = true
        trigger.focus()
      }, duration)
    },
  }
  trigger.addEventListener('click', api.open)
  for (const element of $$(dismiss, root)) element.addEventListener('click', api.close)
  overlays.push(api)
}

overlay(
  $('#kit-modal'),
  $('#open-modal'),
  '[data-modal-dismiss]',
  (parts) => {
    for (const part of parts) {
      part.removeAttribute('data-ending-style')
      part.setAttribute('data-starting-style', '')
    }
    afterPaint(() => {
      for (const part of parts) part.removeAttribute('data-starting-style')
    })
  },
  (parts) => {
    for (const part of parts) part.setAttribute('data-ending-style', '')
  },
  200
)

overlay(
  $('#kit-drawer'),
  $('#open-drawer'),
  '[data-drawer-dismiss]',
  ([backdrop, wrapper]) => {
    backdrop.removeAttribute('data-ending-style')
    backdrop.setAttribute('data-starting-style', '')
    wrapper.setAttribute('data-starting-style', '')
    afterPaint(() => {
      backdrop.removeAttribute('data-starting-style')
      wrapper.removeAttribute('data-starting-style')
      wrapper.removeAttribute('data-closed')
      wrapper.setAttribute('data-open', '')
    })
  },
  ([backdrop, wrapper]) => {
    backdrop.setAttribute('data-ending-style', '')
    wrapper.removeAttribute('data-open')
    wrapper.setAttribute('data-closed', '')
  },
  300
)

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  for (const each of overlays) if (each.isOpen()) each.close()
})

// ---------------------------------------------------------------------------
// Scroll area: the viewport scrolls natively; the kit's thumb is sized to the
// visible share of the list and moved as it scrolls.

for (const area of $$('.infonomic-scroll-area')) {
  const viewport = $('.infonomic-scroll-area-viewport', area)
  const scrollbar = $('.infonomic-scroll-area-scrollbar', area)
  const thumb = $('.infonomic-scroll-area-thumb', area)
  if (viewport == null || scrollbar == null || thumb == null) continue
  const place = () => {
    const { clientHeight, scrollHeight, scrollTop } = viewport
    const track = scrollbar.clientHeight
    const size = Math.max(16, (clientHeight / scrollHeight) * track)
    const room = scrollHeight - clientHeight
    thumb.style.height = `${size}px`
    thumb.style.flex = 'none'
    thumb.style.transform = `translateY(${room > 0 ? (scrollTop / room) * (track - size) : 0}px)`
    scrollbar.hidden = room <= 0
  }
  viewport.addEventListener('scroll', place, { passive: true })
  new ResizeObserver(place).observe(viewport)
  place()
}
