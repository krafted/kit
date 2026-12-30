import { composerTests } from '../../../core/lib/contract'
import { createRoot, on } from 'remix/component'
import { Composer } from './composer'
composerTests((el, { addon, disabled, onSubmit, ...props }) => {
  const root = createRoot(el)
  root.render(
    <Composer.Root {...props} mix={on('submit', onSubmit)}>
      <Composer.Addon>{addon}</Composer.Addon>
      <Composer.Box>
        <Composer.Input aria-label="Prompt" />
        <Composer.Toolbar>
          <Composer.Action disabled={disabled} />
        </Composer.Toolbar>
      </Composer.Box>
    </Composer.Root>,
  )
  return () => root.dispose()
})
