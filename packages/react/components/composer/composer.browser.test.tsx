import { composerTests } from '../../../core/lib/contract'
import { createRoot } from 'react-dom/client'
import { Composer } from './composer'
composerTests((el, { addon, disabled, ...props }) => {
  const root = createRoot(el)
  root.render(
    <Composer.Root {...props} glowColor="#f04291">
      <Composer.Addon>{addon}</Composer.Addon>
      <Composer.Box>
        <Composer.Input aria-label="Prompt" />
        <Composer.Toolbar>
          <Composer.Action disabled={disabled} />
        </Composer.Toolbar>
      </Composer.Box>
    </Composer.Root>,
  )
  return () => root.unmount()
})
