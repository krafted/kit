import { composerTests } from '../../../core/lib/contract'
import { render, nothing } from 'lit'
import { Composer } from './composer'
composerTests((el, { addon, disabled, onSubmit, onStop }) => {
  render(
    Composer.Root(
      { onSubmit, glowColor: '#f04291' },
      Composer.Addon(addon),
      Composer.Box(
        Composer.Input({ label: 'Prompt' }),
        Composer.Toolbar(Composer.Action({ onStop, disabled })),
      ),
    ),
    el,
  )
  return () => {
    render(nothing, el)
  }
})
