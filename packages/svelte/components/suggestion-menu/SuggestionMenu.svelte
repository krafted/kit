<script lang="ts">
  import { connectSuggestions, type SuggestionOptions } from '@kit/core/suggestion-menu'
  let options: SuggestionOptions = $props()
  function mount(node: HTMLElement) {
    return connectSuggestions(node, () => options)
  }
</script>

<div data-suggestions="" hidden {@attach mount}></div>
