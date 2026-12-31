import { classes, keycaps, shortcutLabel, type KbdOptions } from '@kit/core/kbd'
import type { CSSProperties, ComponentProps } from 'react'
export function Kbd({ keys, icons, label, className = '', ...rest }: KbdOptions & ComponentProps<'span'>) {
  return (
    <span
      data-kbd=""
      role="group"
      aria-label={shortcutLabel({ keys, label })}
      {...rest}
      className={classes.group + ' ' + className}
    >
      {keycaps({ keys, icons }).map((cap, i) => (
        <kbd className={classes.key} key={i}>
          {cap.mask ? (
            <i role="img" aria-label={cap.label} style={{ '--glyph': cap.mask } as CSSProperties} />
          ) : (
            cap.text
          )}
        </kbd>
      ))}
    </span>
  )
}
