import { createFileRoute } from '@tanstack/react-router'

import { AccordionDemo, ButtonDemo, TabsDemo } from '@/ui/kit/demos/actions'
import { CodeDemo } from '@/ui/kit/demos/code'
import {
  AlertDemo,
  AvatarDemo,
  BadgeDemo,
  ChipDemo,
  LoadersDemo,
  ScrollAreaDemo,
  TableDemo,
} from '@/ui/kit/demos/display'
import {
  CheckboxDemo,
  InputDemo,
  RadioGroupDemo,
  SelectDemo,
  TextAreaDemo,
} from '@/ui/kit/demos/forms'
import {
  DrawerDemo,
  DropdownDemo,
  ModalDemo,
  ToastDemo,
  TooltipDemo,
} from '@/ui/kit/demos/overlays'
import styles from '@/ui/kit/kit.module.css'
import { useMasonry } from '@/ui/kit/use-masonry'

export const Route = createFileRoute('/kit')({
  component: Kit,
})

/**
 * The page at `/kit`: one panel per component. Each demo with state keeps it
 * to itself, so the page only lays them out.
 */
function Kit() {
  const grid = useMasonry<HTMLDivElement>()
  return (
    <section className={styles.page} aria-labelledby="kit-title">
      <header className={styles.header}>
        <h1 id="kit-title">UI kit</h1>
        <p>
          The React components of @infonomic/uikit, on Base UI, styled by the kit's CSS modules. Use
          the Dark · Light switch in the bar to check both themes.
        </p>
      </header>
      <div ref={grid} className={styles.grid}>
        <ButtonDemo />
        <TabsDemo />
        <AccordionDemo />
        {/* Forms */}
        <InputDemo />
        <TextAreaDemo />
        <CheckboxDemo />
        <RadioGroupDemo />
        <SelectDemo />
        {/* Overlays */}
        <ModalDemo />
        <DrawerDemo />
        <DropdownDemo />
        <TooltipDemo />
        <ToastDemo />
        {/* Display */}
        <BadgeDemo />
        <ChipDemo />
        <AvatarDemo />
        <AlertDemo />
        <LoadersDemo />
        <ScrollAreaDemo />
        <TableDemo />
        {/* Code */}
        <CodeDemo />
      </div>
    </section>
  )
}
