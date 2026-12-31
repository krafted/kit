import { classes, keycaps, shortcutLabel, type KbdOptions } from '@kit/core/kbd'
import { defineComponent, h, type PropType } from 'vue'
export const Kbd = defineComponent({
  props: {
    keys: { type: Array as PropType<readonly string[]>, required: true },
    icons: Object as PropType<KbdOptions['icons']>,
    label: String,
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-kbd': '', class: classes.group, role: 'group', 'aria-label': shortcutLabel(props) },
        keycaps(props).map((cap) =>
          h(
            'kbd',
            { class: classes.key },
            cap.mask
              ? [h('i', { role: 'img', 'aria-label': cap.label, style: { '--glyph': cap.mask } })]
              : cap.text,
          ),
        ),
      )
  },
})
