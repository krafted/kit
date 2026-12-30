<script lang="ts">
  import { TurnTrail } from './turn-trail'

  let { values, select }: { values: string[]; select: (value: string) => void } = $props()
</script>

<TurnTrail.Root viewportId="history" onTurnSelect={select}>
  {#each values as value (value)}<TurnTrail.Segment label={value} {value}>
      Preview {value}
    </TurnTrail.Segment>{/each}
</TurnTrail.Root>
