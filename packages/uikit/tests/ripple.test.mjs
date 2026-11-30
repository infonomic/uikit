/**
 * The ripple's event handling, run against a small stand-in for the DOM.
 *
 * Node has no DOM, and none is installed as a dependency, so `helpers/` would
 * be the wrong home for a real one. The stand-in below implements only what
 * `src/lib/ripple.ts` uses. It deliberately defines no globals: no `document`,
 * no `Element`, no `getComputedStyle`, no `matchMedia`. The ripple must take
 * all of those from the element it is given, which is what makes it work for
 * a document in another window, such as an iframe's.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'

const { Ripple, attachRipple, canRipple } = await import('../src/lib/ripple.ts')

// --------------------------------------------------------------- stand-in

/** One compound selector: `.a.b[c][d="e"]:disabled`. */
const matchesCompound = (element, compound) => {
  for (const [, cls] of compound.matchAll(/\.([\w-]+)/g))
    if (!element.classes.has(cls)) return false
  for (const [, name, , value] of compound.matchAll(/\[([\w-]+)(="([^"]*)")?\]/g)) {
    if (!(name in element.attributes)) return false
    if (value !== undefined && element.attributes[name] !== value) return false
  }
  if (compound.includes(':disabled') && !('disabled' in element.attributes)) return false
  return true
}

class FakeElement {
  nodeType = 1
  children = []
  parent = null
  style = {}
  listeners = new Map()

  constructor(ownerDocument, { classes = [], attributes = {}, position = 'static' } = {}) {
    this.ownerDocument = ownerDocument
    this.classes = new Set(classes)
    this.classList = { add: (c) => this.classes.add(c), contains: (c) => this.classes.has(c) }
    this.attributes = attributes
    this.position = position
    this.offsetWidth = 100
    this.offsetHeight = 40
  }

  matches(selector) {
    return selector.split(',').some((compound) => matchesCompound(this, compound.trim()))
  }

  closest(selector) {
    for (let node = this; node != null; node = node.parent)
      if (node.nodeType === 1 && node.matches(selector)) return node
    return null
  }

  contains(node) {
    for (let current = node; current != null; current = current.parent)
      if (current === this) return true
    return false
  }

  appendChild(child) {
    child.parent = this
    this.children.push(child)
    return child
  }

  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this)
    this.parent = null
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, width: this.offsetWidth, height: this.offsetHeight }
  }

  animate() {
    return this.ownerDocument.defaultView.newAnimation()
  }

  addEventListener(type, listener) {
    this.listeners.set(listener, type)
  }

  removeEventListener(type, listener) {
    if (this.listeners.get(listener) === type) this.listeners.delete(listener)
  }

  get ripples() {
    return this.children.filter((child) => child.classes.has('ripple'))
  }
}

/** A window and its document. Each call is a separate "realm". */
const createWindow = ({ reducedMotion = false } = {}) => {
  const pending = []
  const view = {
    getComputedStyle: (element) => ({ position: element.style.position ?? element.position }),
    matchMedia: (query) => ({ matches: reducedMotion && query.includes('prefers-reduced-motion') }),
    newAnimation() {
      let finish
      const finished = new Promise((resolve) => {
        finish = resolve
      })
      pending.push(finish)
      return { finished }
    },
    /** Ends every running ripple animation, as time would. */
    async finishAnimations() {
      for (const finish of pending.splice(0)) finish()
      await new Promise((resolve) => setImmediate(resolve))
    },
  }
  const document = new FakeElement(null)
  document.nodeType = 9
  document.defaultView = view
  document.ownerDocument = document
  document.createElement = () => new FakeElement(document)
  const element = (options, parent = document) =>
    parent.appendChild(new FakeElement(document, options))
  /** Sends a press up from `target` to the document, as a bubbling event does. */
  const press = (target, init = {}) => {
    const event = { clientX: 10, clientY: 10, button: 0, target, ...init }
    // One event object for the whole trip, as in a browser: only its
    // currentTarget changes from listener to listener.
    for (let node = target; node != null; node = node.parent)
      for (const [listener, type] of [...node.listeners]) {
        if (type !== 'pointerdown') continue
        event.currentTarget = node
        listener(event)
      }
    return event
  }
  return { view, document, element, press }
}

const kitButton = (variant = 'filled', attributes = {}) => ({
  classes: ['infonomic-button', `infonomic-button-${variant}`],
  attributes,
})

/**
 * What the React Button does on mouse down: it calls `Ripple.create` itself,
 * with the event and no target, on a button it has marked `data-ripple="self"`.
 */
const reactPress = (button, init = {}) =>
  new Ripple().create(
    { clientX: 10, clientY: 10, button: 0, currentTarget: button, ...init },
    'light'
  )

// ------------------------------------------------------------------ tests

test('one press on a kit button draws one ripple, light or dark by variant', () => {
  const { document, element, press } = createWindow()
  const detach = attachRipple(document)
  const filled = element(kitButton('filled'))
  const gradient = element(kitButton('gradient'))
  const outlined = element(kitButton('outlined'))
  for (const button of [filled, gradient, outlined]) press(button)
  assert.equal(filled.ripples.length, 1)
  assert.match(filled.ripples[0].style.backgroundColor, /255/)
  assert.match(gradient.ripples[0].style.backgroundColor, /255/)
  assert.match(outlined.ripples[0].style.backgroundColor, /0,0,0/)
  detach()
})

test('a press inside a button ripples the button, and other elements do not ripple', () => {
  const { document, element, press } = createWindow()
  attachRipple(document)
  const button = element(kitButton())
  const label = element({}, button)
  const other = element({ classes: ['not-a-kit-button'] })
  press(label)
  press(other)
  assert.equal(button.ripples.length, 1)
  assert.equal(other.ripples.length, 0)
})

const skipped = [
  ['the right mouse button', {}, { button: 2 }, null],
  ['a disabled button', { disabled: '' }, {}, null],
  ['data-disabled', { 'data-disabled': '' }, {}, null],
  ['aria-disabled="true"', { 'aria-disabled': 'true' }, {}, null],
  ['data-ripple="false" on the button', { 'data-ripple': 'false' }, {}, null],
  ['data-ripple="false" on an ancestor', {}, {}, { attributes: { 'data-ripple': 'false' } }],
]

for (const [name, attributes, init, ancestor] of skipped) {
  test(`no ripple for ${name}: the shared listener`, () => {
    const { document, element, press } = createWindow()
    attachRipple(document)
    const parent = ancestor ? element(ancestor) : document
    const button = element(kitButton('filled', attributes), parent)
    press(button, init)
    assert.equal(button.ripples.length, 0)
  })

  // The React Button does not go through the shared listener. It must follow
  // the same rules, which is why they live in `canRipple` and `create`.
  test(`no ripple for ${name}: a button that makes its own ripple`, () => {
    const { document, element } = createWindow()
    const parent = ancestor ? element(ancestor) : document
    const marked = name.includes('on the button')
      ? attributes
      : { ...attributes, 'data-ripple': 'self' }
    const button = element(kitButton('filled', marked), parent)
    reactPress(button, init)
    assert.equal(button.ripples.length, 0)
    assert.equal(canRipple({ button: init.button ?? 0 }, button), false)
  })
}

test('no ripple for a user who asked for reduced motion, on either path', () => {
  const { document, element, press } = createWindow({ reducedMotion: true })
  attachRipple(document)
  const plain = element(kitButton())
  const own = element(kitButton('filled', { 'data-ripple': 'self' }))
  press(plain)
  reactPress(own)
  assert.equal(plain.ripples.length, 0)
  assert.equal(own.ripples.length, 0)
})

test('a button that makes its own ripple gets one, with the shared listener attached', () => {
  const { document, element, press } = createWindow()
  attachRipple(document)
  const button = element(kitButton('filled', { 'data-ripple': 'self' }))
  // The browser sends pointerdown, which the shared listener hears, and then
  // mousedown, which the React Button answers.
  press(button)
  assert.equal(button.ripples.length, 0, 'the shared listener leaves it alone')
  reactPress(button)
  assert.equal(button.ripples.length, 1)
})

test('overlapping roots draw one ripple per press, and detach independently', () => {
  const { document, element, press } = createWindow()
  const container = element({})
  const inside = element(kitButton(), container)
  const outside = element(kitButton())
  const detachDocument = attachRipple(document)
  const detachContainer = attachRipple(container)

  press(inside)
  assert.equal(inside.ripples.length, 1, 'document and container both hear it; one ripple')
  press(outside)
  assert.equal(outside.ripples.length, 1)

  detachContainer()
  press(inside)
  assert.equal(inside.ripples.length, 2, 'the document still covers it')

  detachDocument()
  press(inside)
  press(outside)
  assert.equal(inside.ripples.length, 2, 'nothing attached: no new ripple')
  assert.equal(outside.ripples.length, 1)
})

test('the container alone covers only what is inside it', () => {
  const { element, press } = createWindow()
  const container = element({})
  const inside = element(kitButton(), container)
  const outside = element(kitButton())
  attachRipple(container)
  press(inside)
  press(outside)
  assert.equal(inside.ripples.length, 1)
  assert.equal(outside.ripples.length, 0)
})

test('attaching to one root twice draws one ripple, until both have detached', () => {
  const { document, element, press } = createWindow()
  const button = element(kitButton())
  const first = attachRipple(document)
  const second = attachRipple(document)
  press(button)
  assert.equal(button.ripples.length, 1)
  first()
  first() // a second call of the same detach is ignored
  press(button)
  assert.equal(button.ripples.length, 2)
  second()
  press(button)
  assert.equal(button.ripples.length, 2)
  assert.equal(document.listeners.size, 0)
})

test('a document from another window works: nothing is read from the globals', () => {
  // This file defines no global document, Element, getComputedStyle or
  // matchMedia, so every element here is foreign in the way an iframe's is.
  for (const name of ['document', 'Element', 'getComputedStyle', 'matchMedia'])
    assert.equal(typeof globalThis[name], 'undefined', `${name} is not a global in this test`)
  const frame = createWindow()
  const parent = createWindow({ reducedMotion: true })
  attachRipple(frame.document)
  const button = frame.element(kitButton())
  frame.press(button)
  assert.equal(button.ripples.length, 1)
  assert.equal(button.ripples[0].ownerDocument, frame.document, 'the circle is made by the frame')
  // The other window's settings do not leak in.
  attachRipple(parent.document)
  const quiet = parent.element(kitButton())
  parent.press(quiet)
  assert.equal(quiet.ripples.length, 0)
})

test('a static button is positioned for the ripple, and a positioned one is left alone', () => {
  const { document, element, press } = createWindow()
  attachRipple(document)
  const fixed = element({ ...kitButton(), position: 'absolute' })
  const still = element(kitButton())
  const never = element(kitButton('filled', { 'data-ripple': 'false' }))
  for (const button of [fixed, still, never]) press(button)
  assert.equal(fixed.style.position, undefined)
  assert.equal(fixed.style.overflow, 'hidden')
  assert.equal(still.style.position, 'relative')
  assert.deepEqual(never.style, {}, 'a button that does not ripple gets no inline style')
})

test('each circle is removed when its animation ends', async () => {
  const { view, document, element, press } = createWindow()
  attachRipple(document)
  const button = element(kitButton())
  for (let i = 0; i < 8; i++) press(button)
  assert.equal(button.ripples.length, 8)
  await view.finishAnimations()
  assert.equal(button.ripples.length, 0)
})
