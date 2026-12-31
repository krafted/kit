<script>
  import { component } from './components'
  let tree = $state.raw([])
  export function update(next) {
    tree = next
  }
  function attributes({ kind, props }) {
    const { renderIcon, ...attrs } = props
    if (attrs.onClick && kind !== 'SelectionGroup.Action') {
      attrs.onclick = attrs.onClick
      delete attrs.onClick
    }
    return attrs
  }
</script>

{#snippet list(nodes)}
  {#each nodes as node, i (node.key ?? i)}
    {#if typeof node === 'string'}{node}
    {:else}
      {@const Type = component(node.kind)}
      {#if typeof Type === 'string'}
        <svelte:element this={Type} {...node.props}>{@render list(node.children)}</svelte:element>
      {:else if node.kind === 'Command'}
        <Type {...attributes(node)}>
          {#snippet icon(item)}{@render list([node.props.renderIcon(item)])}{/snippet}
        </Type>
      {:else if node.children.length}
        <Type {...attributes(node)}>{@render list(node.children)}</Type>
      {:else}
        <Type {...attributes(node)} />
      {/if}
    {/if}
  {/each}
{/snippet}
{@render list(tree)}
