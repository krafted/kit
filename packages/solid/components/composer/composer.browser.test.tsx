import { composerTests } from '../../../core/lib/contract'
import { render } from 'solid-js/web'
import { Composer } from './composer'
composerTests((el, { addon, disabled, ...props }) => {
  return render(
    () => (
      <Composer.Root {...props} glowColor="#f04291">
        <Composer.Addon>{addon}</Composer.Addon>
        <Composer.Box>
          <Composer.Input aria-label="Prompt" />
          <Composer.Toolbar>
            <Composer.Action disabled={disabled} />
          </Composer.Toolbar>
        </Composer.Box>
      </Composer.Root>
    ),
    el,
  )
})
