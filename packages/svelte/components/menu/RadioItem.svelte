<script lang="ts">
  import type { ComponentProps } from 'svelte'
  import Item from './Item.svelte'
  let { checked, ...rest }: ComponentProps<typeof Item> & { checked: boolean } = $props()
</script>

<Item {...rest} role="menuitemradio" aria-checked={checked} />
