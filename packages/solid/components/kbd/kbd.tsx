import { classes, keycaps, shortcutLabel, type KbdOptions } from '@kit/core/kbd'
import { splitProps, For, type JSX } from 'solid-js'
export function Kbd(props: KbdOptions & JSX.HTMLAttributes<HTMLSpanElement>) {
  const [local, rest] = splitProps(props, ['keys', 'icons', 'label', 'class'])
  return (
    <span
      data-kbd=""
      role="group"
      aria-label={shortcutLabel(local)}
      {...rest}
      class={classes.group + ' ' + (local.class ?? '')}
    >
      <For each={keycaps(local)}>
        {(cap) => (
          <kbd class={classes.key}>
            {cap.mask ? <i role="img" aria-label={cap.label} style={{ '--glyph': cap.mask }} /> : cap.text}
          </kbd>
        )}
      </For>
    </span>
  )
}
