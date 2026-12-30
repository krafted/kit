import { tooltipTests } from '../../../core/lib/tooltip-contract'
import { Tooltip } from './tooltip'
import { createApp, h } from 'vue'
tooltipTests((host) => {
  const app = createApp(() =>
    h(Tooltip.Root, {}, () => [
      h('button', { 'aria-describedby': 'note' }, 'Save'),
      h(Tooltip.Content, {}, () => ['Save ', h('strong', 'changes')]),
    ]),
  )
  app.mount(host)
  return () => app.unmount()
})
