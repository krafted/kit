<script lang="ts">
  import {
    classes,
    connectQuestionnaire,
    icon,
    pageProps,
    shortcut,
    type QuestionnaireOptions,
    type Icon,
  } from '@kit/core/questionnaire'
  import { Button } from '../button/button'
  import { Tooltip } from '../tooltip/tooltip'
  let p: QuestionnaireOptions & { class?: string } = $props()
  let pages = $derived(p.questions.map((q, i) => ({ q, v: pageProps(p, i) })))
  function attach(node: HTMLElement) {
    return connectQuestionnaire(node, () => p)
  }
</script>

{#snippet glyph(key: Icon)}
  <i data-q-icon="" aria-hidden="true" style:--q-mask={icon(p, key)}></i>
{/snippet}
<div {@attach attach} data-questionnaire="" class={[classes.root, p.class]}>
  {#each pages as { q, v }, i (q.id)}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (Page accepts numeric and arrow shortcuts) -->
    <div
      data-q-page={q.id}
      role="group"
      aria-label={v.count + ' · ' + q.prompt}
      data-multi={String(!!q.multiple)}
      hidden={i !== 0}
      tabindex={i === 0 ? 0 : -1}
    >
      <div data-q-header="">
        {@render glyph('question')}<span>{p.label ?? 'Question'}</span>
        {#if v.pages}<button
            type="button"
            data-act="previous"
            aria-label="Previous question"
            disabled={i === 0}>{@render glyph('previous')}</button
          >
          <span data-q-count="">{v.count}</span>
          <button type="button" data-act="next" aria-label="Next question" disabled={v.last}
            >{@render glyph('next')}</button
          >{/if}
        {#if p.onDismiss}<button type="button" data-act="dismiss" aria-label="Close questionnaire"
            >{@render glyph('close')}</button
          >{/if}
      </div>
      <div data-q-prompt="">{q.prompt}</div>
      {#if q.multiple}<div data-q-note="">Select all that apply</div>{/if}
      {#each q.options as o, j (o.value)}
        <div data-q-row="" class={classes.row}>
          <button
            data-answer=""
            type="button"
            value={o.value}
            disabled={o.disabled}
            aria-pressed="false"
            aria-label={j + 1 + '. ' + o.label}
            aria-keyshortcuts={shortcut(j)}>{j + 1}</button
          >
          <span data-q-label=""
            >{o.label}{#if o.description}<Tooltip.Root
                ><button type="button" data-q-info="" aria-label={'About ' + o.label}
                  >{@render glyph('info')}</button
                ><Tooltip.Content>{o.description}</Tooltip.Content></Tooltip.Root
              >{/if}</span
          >
          {#if o.recommended}<span data-q-badge="">Recommended</span>{/if}
        </div>
      {/each}
      <div data-q-footer="">
        {#if q.freeform !== false}<label data-q-write=""
            >{@render glyph('write')}<input aria-label={v.placeholder} placeholder={v.placeholder} /></label
          >{/if}
        <div data-q-actions="">
          <span data-act="skip"><Button size="sm" shape="pill" variant="outline">Skip</Button></span>
          <span data-act="accept" data-q-accept=""
            ><Button size="sm" shape="pill" variant="primary">{v.action}</Button></span
          >
        </div>
      </div>
    </div>
  {/each}
</div>
