/**
 * Compile-time checks that the kit's published types resolve for a consumer.
 * `skipLibCheck` hides a broken declaration file by degrading it to `any`, so
 * these assert the types are the real ones. Checked by `pnpm typecheck`; never
 * imported at runtime.
 */
import { buttonClasses, buttonContract, type buttonStyles } from '@infonomic/uikit/classes/button'
import { type ModalPart, modalClasses, type modalStyles } from '@infonomic/uikit/classes/modal'

type IsAny<T> = 0 extends 1 & T ? true : false
type Assert<T extends true> = T
type Not<T extends boolean> = T extends true ? false : true

// The class maps have exact keys.
export type MapsAreTyped = [
  Assert<Not<IsAny<typeof buttonStyles>>>,
  Assert<Not<IsAny<typeof modalStyles>>>,
  Assert<'filled-weak' extends keyof typeof buttonStyles ? true : false>,
  Assert<'modal-wrapper' extends keyof typeof modalStyles ? true : false>,
  Assert<'not-a-class' extends keyof typeof buttonStyles ? false : true>,
]

// The recipe's options are the kit's own unions.
buttonClasses({ intent: 'danger', variant: 'outlined', size: 'lg', shape: 'round' })
// @ts-expect-error not a variant
buttonClasses({ variant: 'nope' })
// @ts-expect-error not an intent
buttonClasses({ intent: 'nope' })

// Parts are a closed set, and the contract is a literal.
export const part: ModalPart = 'backdrop'
// @ts-expect-error not a part
export const notAPart: ModalPart = 'footer'
export const wrapper: string = modalClasses.wrapper
export const hook: 'infonomic-button' = buttonContract.parts.root.plainClass
