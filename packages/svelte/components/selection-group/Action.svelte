<script lang="ts">
  import { Button, type ButtonOptions } from '../button/button'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { performAction, type ActionHandler } from '@kit/core/selection-group'
  let {
    onClick,
    ...rest
  }: Omit<HTMLButtonAttributes, 'onclick' | 'type'> & ButtonOptions & { onClick: ActionHandler } = $props()
</script>

<Button
  variant="ghost"
  size="sm"
  {...rest}
  type="button"
  onclick={(event: MouseEvent) => performAction(event, onClick)}
/>
