import { connectGlass, glassClass } from '../../packages/core/components/glass/glass'
const list = document.querySelector('main')!
const lens = document.querySelector('section')!
lens.className = glassClass
list.innerHTML = Array.from(
  { length: 80 },
  (_, i) => `<article><i style="--h:${i * 37}"></i>Workspace project ${i + 1}</article>`,
).join('')
const next = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
function start(mode: string) {
  return mode === 'lens' ? connectGlass(lens) : () => {}
}
function move(scene: string, offset: number) {
  if (scene === 'scroll') list.scrollTop = 580 + 500 * offset
  else lens.style.transform = 'translateY(' + offset * 120 + 'px)'
}
async function measure(mode: string, scene: string) {
  const release = start(mode)
  lens.textContent = scene + ' / ' + mode
  const frames: number[] = []
  let last = await next()
  for (let i = 0; i < 150; i++) {
    const offset = Math.sin(i * 0.05)
    move(scene, offset)
    const now = await next()
    if (i >= 30) frames.push(now - last)
    last = now
  }
  const rendered = !!lens.querySelector('canvas')
  const filter = getComputedStyle(lens).backdropFilter
  release()
  lens.style.transform = ''
  const fps = 120000 / frames.reduce((a, b) => a + b, 0)
  frames.sort((a, b) => a - b)
  return { scene, mode, rendered, filter, fps, p95: frames[113], over25: frames.filter((n) => n > 25).length }
}
async function run() {
  const results = []
  for (const scene of ['scroll', 'move']) {
    for (const mode of ['native', 'lens', 'lens', 'native']) results.push(await measure(mode, scene))
  }
  const body = JSON.stringify({
    browser: navigator.userAgent,
    dpr: devicePixelRatio,
    width: innerWidth,
    results,
  })
  await fetch('/results', { method: 'POST', body })
  lens.textContent = 'Finished'
}
void run()
