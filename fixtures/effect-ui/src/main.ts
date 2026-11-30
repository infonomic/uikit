import './host.css'

import { UiSchema } from '@effect/ui'
import { BrowserHost, Html, HtmlScheduler } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'

import { Button } from './Button'
import { Modal } from './Modal'

const Message = UiSchema.TaggedEnum({ SetOpen: { open: Schema.Boolean } })

const Page = Html.component({
  name: 'Page',
  props: Schema.Struct({}),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ open: false }),
  update: { SetOpen: ($, { open }) => $.evolve({ open }) },
  view: (h, model) =>
    h.main.class('page').children(
      Button(h, { id: 'btn' }).children('Kit button'),
      Button(h, { id: 'btn-util', class: 'rounded-full' }).children('With a utility'),
      Button(h, {
        id: 'open',
        variant: 'outlined',
        intent: 'secondary',
        onPress: Message.SetOpen({ open: true }),
      }).children('Open modal'),
      Modal(h, {
        open: model.open,
        title: 'Modal title',
        onRequestClose: () => Message.SetOpen({ open: false }),
        body: h.p('Styled by @infonomic/uikit, driven by @effect/ui-kit.'),
        actions: Button(h, {
          id: 'close',
          variant: 'outlined',
          intent: 'noeffect',
          onPress: Message.SetOpen({ open: false }),
        }).children('Close'),
      })
    ),
})

BrowserHost.mount(Page, {}, document.getElementById('root')!).pipe(
  // Open within the press, as a production build does, even in an unbundled dev build.
  Layer.provide(HtmlScheduler.layer({ budget: '1 second' })),
  Layer.launch,
  Effect.runFork
)
