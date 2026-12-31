<script lang="ts">
  import { highlightClass, resolveParts, type HighlightProps } from '@kit/core/highlight'
  let props: HighlightProps = $props()
</script>

<span
  >{#each resolveParts(props) as part}{#if part.match}<mark class={highlightClass}>{part.text}</mark
      >{:else}{part.text}{/if}{/each}</span
>
