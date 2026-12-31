import { Kbd } from '../kbd/kbd'
import {
  onUpdated,
  onMounted,
  onUnmounted,
  ref,
  defineComponent,
  provide,
  inject,
  h,
  mergeProps,
  type InjectionKey,
  type PropType,
} from 'vue'
import { actionAttributes, submitOnEnter } from '@kit/core/keyboard'
import { composerPrompt, boxClass, observeLayout, measureField } from '@kit/core/layout'
import { contextRing, contextLabel, type ContextUsage } from '@kit/core/layout'
import '@kit/core/composer.css'

const Turn: InjectionKey<() => (() => void) | undefined> = Symbol('turn')
const Root = defineComponent({
  inheritAttrs: false,
  props: {
    suggestion: String,
    typeToFocus: Boolean,
    size: String as PropType<'default' | 'compact'>,
    onStop: Function as PropType<() => void>,
    glow: { type: Boolean, default: true },
  },
  setup(props, { attrs, slots }) {
    provide(Turn, () => props.onStop)
    return () =>
      h(
        'form',
        mergeProps(
          {
            'aria-label': 'Composer',
            class: 'ak-composer',
            'data-glow': props.glow,
            'data-type-to-focus': String(props.typeToFocus),
            'data-suggestion': props.suggestion,
            'data-size': props.size,
            'data-working': !!props.onStop,
          },
          attrs,
        ),
        slots.default?.(),
      )
  },
})
function layer(name: string) {
  return defineComponent({
    setup(_, { slots }) {
      return () => h('div', { class: name }, slots.default?.())
    },
  })
}
const Box = defineComponent({
  setup(_, { slots }) {
    const halo = ref<HTMLSpanElement>()
    let dispose: (() => void) | undefined
    onMounted(() => {
      dispose = observeLayout(halo.value!)
    })
    onUpdated(() => measureField(halo.value!.closest('form')!))
    onUnmounted(() => dispose?.())
    return () =>
      h('div', { class: boxClass }, [
        h(
          'span',
          { 'aria-hidden': 'true', ref: halo, class: 'ak-halo' },
          h('span', h('span', { class: 'ak-flare' })),
        ),
        h('span', { class: 'ak-completion', 'aria-hidden': 'true' }, [h('span'), h(Kbd, { keys: ['Tab'] })]),
        slots.default?.(),
      ])
  },
})
const Input = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs }) {
    const turn = inject(Turn, () => undefined)
    return () =>
      h(
        'textarea',
        mergeProps(
          { 'aria-label': 'Message', name: 'message', placeholder: composerPrompt(!!turn()) },
          attrs,
          {
            onKeydown: submitOnEnter,
          },
        ),
      )
  },
})
const Action = defineComponent({
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const stop = inject(Turn, () => undefined)
    function handleClick(event: MouseEvent) {
      if (!event.defaultPrevented) stop()?.()
    }
    return () => {
      const defaults = actionAttributes(!!stop())
      return h(
        'button',
        mergeProps(defaults, attrs, { type: defaults.type, class: 'ak-action', onClick: handleClick }),
        slots.default?.() ?? glyph(!!stop()),
      )
    }
  },
})
function glyph(stop: boolean) {
  return h('svg', { 'aria-hidden': 'true', viewBox: '0 0 16 16' }, [
    stop
      ? h('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.4, fill: 'currentColor' })
      : h('path', {
          d: 'M8 14V2m-5 5 5-5 5 5',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
  ])
}
const Context = defineComponent({
  props: { usage: { type: Object as PropType<ContextUsage>, required: true } },
  setup(props) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          class: 'ak-context',
          'aria-expanded': 'false',
          'aria-label': contextLabel(props.usage),
          'data-context-usage': JSON.stringify(props.usage),
        },
        h('i', { style: { background: contextRing(props.usage) } }),
      )
  },
})
export const Composer = {
  Context,
  Root,
  Addon: layer('ak-addon'),
  Box,
  Input,
  Toolbar: layer('ak-bar'),
  Action,
}
