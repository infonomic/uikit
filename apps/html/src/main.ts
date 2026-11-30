// The plain-class modal's behaviour: nothing but the state attributes the kit's
// stylesheet reads. Focus management and dismissal are left out for brevity; a
// real page should use <dialog> or a behaviour library for those.
const modal = document.getElementById('modal')
const parts = () =>
  modal?.querySelectorAll<HTMLElement>('.infonomic-modal-backdrop, .infonomic-modal-wrapper') ?? []

function open(): void {
  if (modal == null) return
  modal.hidden = false
  for (const part of parts()) part.setAttribute('data-starting-style', '')
  // Next frame: remove the starting style so the transition runs to the open state.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (const part of parts()) part.removeAttribute('data-starting-style')
    })
  })
}

function close(): void {
  if (modal == null) return
  for (const part of parts()) part.setAttribute('data-ending-style', '')
  window.setTimeout(() => {
    modal.hidden = true
    for (const part of parts()) part.removeAttribute('data-ending-style')
  }, 200)
}

document.getElementById('open-modal')?.addEventListener('click', open)
document.getElementById('close-modal')?.addEventListener('click', close)
