import { useEffect, useRef } from 'react'

/**
 * Packs a CSS grid into a masonry layout. CSS can't do this yet without
 * `display: grid-lanes`, so once this runs the grid gets small rows (see
 * `.grid[data-masonry]` in kit.module.css) and each panel spans as many rows as
 * its height needs. A ResizeObserver re-measures a panel whenever it changes
 * size (an accordion opening, a narrower viewport), and a MutationObserver
 * picks up panels added later.
 */
export function useMasonry<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const grid = ref.current
    if (grid == null) return

    const span = (panel: HTMLElement) => {
      const row = Number.parseFloat(getComputedStyle(grid).gridAutoRows)
      const gap = Number.parseFloat(getComputedStyle(panel).marginBottom) || 0
      if (!(row > 0)) return
      const rows = Math.ceil((panel.getBoundingClientRect().height + gap) / row)
      panel.style.gridRowEnd = `span ${rows}`
    }

    const resize = new ResizeObserver((entries) => {
      for (const entry of entries) span(entry.target as HTMLElement)
    })
    const watch = () => {
      resize.disconnect()
      for (const panel of grid.children) resize.observe(panel)
    }
    const added = new MutationObserver(watch)

    grid.dataset.masonry = ''
    watch()
    added.observe(grid, { childList: true })

    return () => {
      resize.disconnect()
      added.disconnect()
      delete grid.dataset.masonry
      for (const panel of grid.children) (panel as HTMLElement).style.gridRowEnd = ''
    }
  }, [])

  return ref
}
