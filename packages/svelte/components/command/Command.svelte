<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import {
    CommandModel,
    classes,
    commandClass,
    commandLabel,
    fieldProps,
    rowProps,
    backLabel,
    badgeVariant,
    type CommandOptions,
    type CommandItem,
  } from '@kit/core/command'
  import { Kbd } from '../kbd/kbd'
  import { Badge } from '../badge/badge'
  let props: CommandOptions & { class?: string; icon?: Snippet<[CommandItem]> } = $props()
  const model = untrack(() => new CommandModel({ ...props }))
  let view = $state.raw(model.view)
  function attach(root: HTMLDivElement) {
    return model.connect(root, () => {
      view = model.view
    })
  }
  $effect(() => {
    const options = { ...props }
    untrack(() => model.configure(options))
  })
</script>

<div data-command="" class={commandClass(props.class)} {@attach attach}>
  <div data-command-bar="">
    {#if view.parent}
      <button type="button" data-command-back="" aria-label={backLabel(props)}>←</button>
    {/if}
    <input autocomplete="off" {...fieldProps(props, view)} />
    {#if view.loading}<span aria-hidden="true" data-command-spinner=""></span>{/if}
  </div>
  <div
    data-command-list=""
    data-scroll-mode="buttons"
    class={classes.list}
    role="listbox"
    aria-label={commandLabel(props)}
    aria-busy={view.loading}
  >
    {#each view.rows as { item, heading, parts }, i (item.id)}
      {#if heading}<div data-command-heading="" role="presentation">{heading}</div>{/if}
      <div role="option" aria-selected="false" class={classes.row} {...rowProps(item, i)}>
        {#if props.icon}<span data-command-icon="" aria-hidden="true">{@render props.icon(item)}</span>{/if}
        <span data-command-label=""
          >{#each parts as part}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span
        >
        {#if item.badge != null}<Badge variant={badgeVariant(item)}>{item.badge}</Badge>{/if}
        {#if item.detail}<span data-command-detail="">{item.detail}</span>{/if}
        {#if item.shortcut}<Kbd keys={item.shortcut} />{/if}
      </div>
    {/each}
  </div>
  <div role="status">{view.message}</div>
</div>
