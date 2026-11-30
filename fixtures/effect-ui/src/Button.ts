import type { Html } from '@effect/ui/html'
import { Button as KitButton } from '@effect/ui-kit'
import { type ButtonClassOptions, buttonClasses } from '@infonomic/uikit/classes/button'

export interface ButtonOptions<Msg> extends ButtonClassOptions {
  readonly onPress?: Msg
  readonly disabled?: boolean
  readonly id?: string
  /** Extra classes from the caller, after the kit's. */
  readonly class?: string
}

/**
 * An @effect/ui-kit Button styled by @infonomic/uikit. Behaviour is the Effect
 * kit's; every class comes from the uikit recipe, plain hooks included.
 */
export const Button = <Msg>(h: Html.H<Msg>, options: ButtonOptions<Msg> = {}) => {
  const { onPress, disabled = false, id, class: extra, ...choices } = options
  const classes =
    extra === undefined ? buttonClasses(choices) : `${buttonClasses(choices)} ${extra}`
  const button = KitButton(h, {
    props: { disabled },
    ...(onPress === undefined ? {} : { onPress }),
  }).class(classes)
  return id === undefined ? button : button.attr('id', id)
}
