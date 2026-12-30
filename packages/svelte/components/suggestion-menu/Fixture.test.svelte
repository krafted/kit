<script lang="ts">
  import { Composer } from '../composer/composer'
  import { SuggestionMenu } from './suggestion-menu'
  import type { Suggestion } from './suggestion-menu'
  let { items }: { items: Suggestion[] } = $props()
</script>

<Composer.Root
  ><Composer.Addon><SuggestionMenu {items} /></Composer.Addon><Composer.Box><Composer.Input /></Composer.Box
  ></Composer.Root
>
