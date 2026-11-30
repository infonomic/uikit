/**
 * Material-style ripple effect.
 *
 * Based on material-ripple-effects by Sajad Ahmad Nawabi (https://github.com/sajadevo/material-ripple-effects)
 * Original work licensed under the MIT License.
 * Copyright (c) 2021 Sajad Ahmad Nawabi
 *
 * Adapted for use as an ESM/TypeScript module with minor improvements. It uses
 * the DOM only, so any framework can import it.
 */

export type RippleColor = 'light' | 'dark'

/** The part of a mouse or pointer event that a ripple needs. */
export interface RipplePress {
  clientX: number
  clientY: number
  currentTarget: EventTarget | null
  /** The mouse button, where the event has one. Only the main button ripples. */
  button?: number
}

// `false` turns the ripple off, on an element or on anything around it.
const optOutSelector = '[data-ripple="false"]'
const disabledSelector = ':disabled, [data-disabled], [aria-disabled="true"]'

/**
 * Whether a press on `element` may draw a ripple. Every ripple goes through
 * this, whichever listener asked for it, so the rules are the same for a React
 * Button, an Astro Button and a button drawn by any other framework.
 *
 * No ripple for: any mouse button but the main one, a disabled element
 * (`disabled`, `data-disabled` or `aria-disabled="true"`), an element with
 * `data-ripple="false"` or inside one, and a user who has asked for reduced
 * motion.
 *
 * It asks the element's own document and window, not the globals, so it works
 * for an element inside an iframe.
 */
export function canRipple(event: { button?: number }, element: Element): boolean {
  if (event.button != null && event.button !== 0) return false
  if (element.matches(disabledSelector) || element.closest(optOutSelector) != null) return false
  const view = element.ownerDocument.defaultView
  return view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== true
}

export class Ripple {
  private x = 0
  private y = 0
  private z = 0

  private findFurthestPoint(
    clickPointX: number,
    elementWidth: number,
    offsetX: number,
    clickPointY: number,
    elementHeight: number,
    offsetY: number
  ): number {
    this.x = clickPointX - offsetX > elementWidth / 2 ? 0 : elementWidth
    this.y = clickPointY - offsetY > elementHeight / 2 ? 0 : elementHeight
    this.z = Math.hypot(this.x - (clickPointX - offsetX), this.y - (clickPointY - offsetY))

    return this.z
  }

  private applyStyles(
    element: HTMLSpanElement,
    color: RippleColor,
    rect: DOMRect,
    radius: number,
    clientX: number,
    clientY: number
  ): void {
    element.classList.add('ripple')
    element.style.backgroundColor = color === 'dark' ? 'rgba(0,0,0, 0.2)' : 'rgba(255,255,255, 0.3)'
    element.style.borderRadius = '50%'
    element.style.pointerEvents = 'none'
    element.style.position = 'absolute'
    element.style.left = `${clientX - rect.left - radius}px`
    element.style.top = `${clientY - rect.top - radius}px`
    element.style.width = element.style.height = `${radius * 2}px`
  }

  private applyAnimation(element: HTMLSpanElement): Animation {
    return element.animate(
      [
        { transform: 'scale(0)', opacity: 1 },
        { transform: 'scale(1.5)', opacity: 0 },
      ],
      {
        duration: 500,
        easing: 'linear',
      }
    )
  }

  /**
   * Draws one ripple from the point of the press.
   *
   * The ripple is drawn in `target`, or in the event's `currentTarget` when no
   * target is given. Pass the target when the listener is on an ancestor, where
   * `currentTarget` is that ancestor and not the element pressed.
   *
   * Nothing is drawn when `canRipple` says no: see the rules there.
   */
  create(event: RipplePress, color: RippleColor = 'light', target?: HTMLElement): void {
    const element = target ?? (event.currentTarget as HTMLElement | null)
    if (element == null || !canRipple(event, element)) return
    const view = element.ownerDocument.defaultView
    if (view == null) return

    // The circle is placed against the element and clipped to it. An element
    // that is already positioned keeps its own position.
    if (view.getComputedStyle(element).position === 'static') element.style.position = 'relative'
    element.style.overflow = 'hidden'

    const rect = element.getBoundingClientRect()

    const radius = this.findFurthestPoint(
      event.clientX,
      element.offsetWidth,
      rect.left,
      event.clientY,
      element.offsetHeight,
      rect.top
    )

    const circle = element.ownerDocument.createElement('span')

    this.applyStyles(circle, color, rect, radius, event.clientX, event.clientY)
    element.appendChild(circle)

    // Removed when the animation ends, or when it is cancelled, which is what
    // happens if the element leaves the page first.
    const remove = (): void => circle.remove()
    this.applyAnimation(circle).finished.then(remove, remove)
  }
}

const buttonSelector = '.infonomic-button'
const lightSelector = '.infonomic-button-filled, .infonomic-button-gradient'
// `self` marks a button that makes its own ripple, as the React Button does, so
// that a page with both kinds never draws two for one press.
const ownRippleSelector = '[data-ripple="self"]'

interface Attachment {
  count: number
  detach: () => void
}

const attachments = new WeakMap<Document | Element, Attachment>()

// Presses already answered. Roots can overlap, a container inside a document
// that is attached too, and the press reaches both listeners.
const answered = new WeakSet<Event>()

/** An element from any window: `instanceof Element` fails across iframes. */
const isElement = (node: unknown): node is Element =>
  node != null && (node as Node).nodeType === 1 && typeof (node as Element).closest === 'function'

/**
 * Gives every kit button inside `root` a ripple, with one listener on `root`.
 *
 * A press on an element with the `infonomic-button` class, or on anything
 * inside one, draws a ripple in that button: light on a filled or gradient
 * button, dark on the others. Buttons added later are covered too.
 *
 * No ripple is drawn where `canRipple` says no, or for a button that makes its
 * own ripple (`data-ripple="self"`).
 *
 * Returns a function that removes the ripple from `root`. A press draws one
 * ripple however many roots it passes through: attaching to the same root more
 * than once, or to a container inside an attached document, changes nothing.
 * Each attachment is removed on its own, and a root's listener stays until
 * every caller for that root has detached.
 *
 * `root` may belong to another window, such as an iframe's document.
 */
export function attachRipple(root: Document | Element): () => void {
  let attachment = attachments.get(root)

  if (attachment == null) {
    const ripple = new Ripple()
    const onPointerDown = (event: Event): void => {
      const press = event as PointerEvent
      if (answered.has(press) || !isElement(press.target)) return
      const button = press.target.closest<HTMLElement>(buttonSelector)
      if (button == null || !root.contains(button)) return
      answered.add(press)
      if (button.matches(ownRippleSelector)) return
      ripple.create(press, button.matches(lightSelector) ? 'light' : 'dark', button)
    }
    root.addEventListener('pointerdown', onPointerDown)
    const created: Attachment = {
      count: 0,
      detach: () => root.removeEventListener('pointerdown', onPointerDown),
    }
    attachments.set(root, created)
    attachment = created
  }

  const current = attachment
  current.count += 1
  let detached = false

  return () => {
    if (detached) return
    detached = true
    current.count -= 1
    if (current.count === 0) {
      current.detach()
      attachments.delete(root)
    }
  }
}

export default Ripple
