import { defineComponent, h, type PropType } from 'vue'
import { variantOf, buttonVariants, isBlocked, busyProps, type ButtonOptions } from '@kit/core/button'
export { buttonVariants }
export const buttonProps = {
  material: String as PropType<ButtonOptions['material']>,
  variant: String as PropType<ButtonOptions['variant']>,
  shape: String as PropType<ButtonOptions['shape']>,
  size: String as PropType<ButtonOptions['size']>,
  disabled: Boolean,
  loading: Boolean,
}
export const Button = defineComponent({
  name: 'KitButton',
  inheritAttrs: false,
  props: {
    ...buttonProps,
    href: String,
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        props.href === undefined ? 'button' : 'a',
        {
          ...attrs,
          ...state(props.href, isBlocked(props), attrs.type),
          ...busyProps(props.loading),
          'data-slot': 'button',
          'data-variant': variantOf(props),
          class: [buttonVariants(props), attrs.class],
        },
        slots.default?.(),
      )
  },
})
function state(href: string | undefined, disabled: boolean, type: unknown) {
  if (href === undefined) return { disabled, type: type ?? 'button' }
  return linkState(href, disabled)
}
function linkState(href: string, disabled: boolean) {
  return disabled ? { role: 'link', 'aria-disabled': true, tabindex: -1, onClick: undefined } : { href }
}
