<script lang="ts">
  import { Button, type ButtonOptions } from '../button/button'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  let props: HTMLButtonAttributes & ButtonOptions = $props()
</script>

<Button {...props} type="button" aria-haspopup="menu" />
