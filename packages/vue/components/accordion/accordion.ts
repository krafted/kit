import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import { classes, connectAccordion, type AccordionOptions } from '@kit/core/accordion'
const Root = defineComponent({
  props: { mode: { type: String as PropType<AccordionOptions['mode']>, default: 'single' } },
  setup(p, { slots }) {
    const el = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectAccordion(el.value!)
    })
    onBeforeUnmount(() => release())
    return () => h('div', { ref: el, class: classes.root, 'data-accordion': p.mode }, slots.default?.())
  },
})
const Item = defineComponent({
  props: { label: { type: String, required: true }, disabled: Boolean, defaultOpen: Boolean },
  setup(p, { slots }) {
    return () =>
      h('details', { 'data-accordion-item': '', 'data-default-open': String(p.defaultOpen) }, [
        h('summary', { 'aria-disabled': p.disabled, tabindex: p.disabled ? -1 : 0 }, [
          h('span', { 'data-accordion-label': '' }, p.label),
        ]),
        h('div', { 'data-accordion-body': '' }, slots.default?.()),
      ])
  },
})
export const Accordion = { Root, Item }
