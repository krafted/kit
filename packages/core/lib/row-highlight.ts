import './row-highlight.css'

function intent(row: HTMLElement) {
  return row.matches('[data-danger], [data-intent="destructive"]') ? 'destructive' : 'default'
}

export function highlightRow(list: HTMLElement, row?: HTMLElement) {
  if (!row?.offsetHeight) return list.removeAttribute('data-row-highlight')
  list.style.setProperty('--kit-row-y', row.offsetTop + 'px')
  list.style.setProperty('--kit-row-height', row.offsetHeight + 'px')
  list.dataset.rowHighlight = intent(row)
}

export function trackMenuFocus(panel: HTMLElement, signal: AbortSignal) {
  function refresh() {
    const row = panel.querySelector<HTMLElement>('[role^="menuitem"]:focus')
    highlightRow(panel, row ?? undefined)
  }
  panel.addEventListener('focusin', refresh, { signal })
  panel.addEventListener('beforetoggle', () => highlightRow(panel), { signal })
  const resize = new ResizeObserver(refresh)
  resize.observe(panel)
  signal.addEventListener('abort', () => resize.disconnect())
}
