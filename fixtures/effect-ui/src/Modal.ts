import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Dialog } from '@effect/ui-kit'
import { modalClasses } from '@infonomic/uikit/classes/modal'

export interface ModalOptions<Msg> {
  readonly open: boolean
  readonly title: string
  readonly onRequestClose: () => Msg
  readonly body: View.Content<Msg>
  readonly actions: View.Content<Msg>
}

/**
 * An @effect/ui-kit Dialog drawn with @infonomic/uikit's Modal anatomy:
 * backdrop, wrapper (the element with the dialog role, as in the React Modal),
 * container, header, content and actions.
 */
export const Modal = <Msg>(h: Html.H<Msg>, options: ModalOptions<Msg>) =>
  Dialog(h, {
    props: { open: options.open },
    onEmit: {
      RequestedOpen: () => undefined,
      RequestedClose: () => options.onRequestClose(),
      Settled: () => undefined,
    },
    view: (dialog) =>
      h.div(
        dialog
          .portal(h.div)
          ?.children(
            dialog.backdrop(h.div.class(modalClasses.backdrop)),
            dialog
              .popup(h.div.class(modalClasses.wrapper))
              .children(
                h.div
                  .class(modalClasses.container)
                  .children(
                    h.div
                      .class(`${modalClasses.header} prose`)
                      .children(dialog.title(h.h2).children(options.title)),
                    h.div.class(modalClasses.content).children(options.body),
                    h.div.class(modalClasses.actions).children(options.actions)
                  )
              )
          )
      ),
  })
