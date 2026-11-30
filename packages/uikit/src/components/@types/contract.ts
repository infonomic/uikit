/**
 * The styling contract of one component: what an adapter for any framework has
 * to render for the kit's stylesheet to apply. Covered by semver.
 *
 * Behaviour (focus, dismissal, keyboard) is not part of it. That belongs to the
 * adapter's behaviour library, which reports state through the attributes and
 * CSS variables listed here. The vocabulary is Base UI's.
 */
export interface ComponentContract {
  /** Component name as exported from the React entry. */
  name: string
  /** The CSS module, relative to `src/`. */
  module: string
  parts: Record<string, PartContract>
}

export interface PartContract {
  /** What the part is, and the Base UI part it corresponds to where there is one. */
  description: string
  /**
   * The plain class every adapter puts on this part, beside the generated one.
   * Hosts target it from `@layer overrides`, and hand-written markup uses it on
   * its own.
   */
  plainClass: string
  /** The part's class in the CSS module (the key in the component's class map). */
  moduleClass: string
  /**
   * The author's choices on this part, by option (`intent`, `variant`, `size`,
   * ...). Each option maps a module class key to its plain class.
   */
  modifiers?: Record<string, Readonly<Record<string, string>>>
  /**
   * Data attributes the stylesheet reads on this part. The behaviour layer sets
   * them; hand-written markup has to write them itself.
   */
  states?: readonly string[]
  /** CSS variables the stylesheet reads on this part that the adapter must set. */
  suppliedVariables?: readonly string[]
  /**
   * CSS variables the part's styles read that nothing in the kit sets: optional
   * hooks a host may set to restyle it. Each is read with a fallback.
   */
  themingVariables?: readonly string[]
}
