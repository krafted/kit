import { type Handle, type Props } from 'remix/component'
import { classes, keycaps, shortcutLabel, type KbdOptions } from '@kit/core/kbd'
export function Kbd(h: Handle<Props<'span'> & KbdOptions>) {
  return () => {
    const { keys, icons, label, class: cls, ...rest } = h.props
    return (
      <span
        data-kbd=""
        role="group"
        aria-label={shortcutLabel({ keys, label })}
        {...rest}
        class={[classes.group, cls].join(' ')}
      >
        {keycaps({ keys, icons }).map((cap) => (
          <kbd class={classes.key}>
            {cap.mask ? <i role="img" aria-label={cap.label} style={{ '--glyph': cap.mask }} /> : cap.text}
          </kbd>
        ))}
      </span>
    )
  }
}
