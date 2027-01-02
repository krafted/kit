import { type Handle, type Props } from 'remix/component'
import { fieldClass, type FieldOptions } from '@kit/core/field'
export function Field(h: Handle<Props<'div'> & FieldOptions>) {
  return () => {
    const { size, class: cls, ...rest } = h.props
    return <div {...rest} class={[fieldClass({ size }), cls].join(' ')} />
  }
}
