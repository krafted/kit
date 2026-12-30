import { items, suggestionTests } from '../../../core/lib/suggestion-contract'
import { SuggestionMenu } from './suggestion-menu'
import { Composer } from '../composer/composer'
import { createRoot } from 'remix/component'
suggestionTests((host) => {
  const root = createRoot(host)
  root.render(
    <Composer.Root>
      <Composer.Addon>
        <SuggestionMenu items={items} />
      </Composer.Addon>
      <Composer.Box>
        <Composer.Input />
      </Composer.Box>
    </Composer.Root>,
  )
  return () => root.dispose()
})
