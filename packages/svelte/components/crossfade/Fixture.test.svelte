<script lang="ts">
  import { Crossfade } from './crossfade'
  let text = $state('Ready')
  export function set(value: string) {
    text = value
  }
</script>

<Crossfade duration={600}>{text}</Crossfade>
