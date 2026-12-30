<script lang="ts">
  import { Composer } from './composer'

  let {
    options,
  }: {
    options: {
      addon?: string
      variant?: 'default' | 'compact'
      glow?: boolean
      disabled?: boolean
      onStop?: () => void
      onSubmit: (e: { preventDefault: () => void }) => void
    }
  } = $props()
</script>

<Composer.Root
  variant={options.variant}
  glow={options.glow}
  onStop={options.onStop}
  onsubmit={options.onSubmit}
>
  <Composer.Addon>{options.addon ?? ''}</Composer.Addon>
  <Composer.Box>
    <Composer.Input aria-label="Prompt" /><Composer.Toolbar>
      <Composer.Action disabled={options.disabled} />
    </Composer.Toolbar>
  </Composer.Box>
</Composer.Root>
