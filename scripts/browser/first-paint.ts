// Runs before hydration, including on a saved, non-React framework.
export function observeComposer(framework: string) {
  if (location.pathname != '/docs/composer') return
  let seen = false
  function sample() {
    checkForm()
    checkPicker()
    if (!document.documentElement.hasAttribute('data-paint-checked')) requestAnimationFrame(sample)
  }
  function checkForm() {
    const form = document.querySelector<HTMLElement>('.stage form')
    if (!form) return missing()
    if (!form.offsetHeight) return
    seen = true
    completion(form)
    checkAddon(form)
  }
  function completion(form: HTMLElement) {
    const hint = form.querySelector<HTMLElement>('.ak-completion [data-kbd]')
    if (!hint!.offsetWidth) fail('Missing initial Tab hint')

    const handle = form.querySelector('[data-queue-handle]')
    if (handle) checkMask(handle)
  }
  function missing() {
    if (seen) fail('Preview cleared')
  }
  function checkAddon(form: HTMLElement) {
    if (!form.querySelector<HTMLElement>('.ak-addon')!.offsetHeight) fail('Queue missing')
    if (form.dataset.addon === 'closed') fail('Queue collapsed')
  }
  function checkMask(handle: Element) {
    if (getComputedStyle(handle, '::before').maskImage === 'none') fail('Missing grip mask')
  }
  function fail(message: string) {
    document.documentElement.dataset.paintError = message
  }
  function checkPicker() {
    for (const choice of document.querySelectorAll<HTMLElement>('.framework-option')) {
      if (choice.querySelector('img')!.offsetWidth) verify(choice.dataset.id)
    }
  }
  function verify(id?: string) {
    if (id !== framework) fail('Wrong framework')
  }
  document.addEventListener('transitionrun', (event) => {
    if (document.documentElement.hasAttribute('data-paint-checked')) return
    if ((event.target as Element).matches('.stage .ak-composer,.stage .ak-addon')) fail('Initial transition')
  })
  requestAnimationFrame(sample)
}
