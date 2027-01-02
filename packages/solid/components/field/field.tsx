import { splitProps, type JSX } from 'solid-js'
import { fieldClass, type FieldOptions } from '@kit/core/field'
export function Field(props: JSX.HTMLAttributes<HTMLDivElement> & FieldOptions) {
  const [local, rest] = splitProps(props, ['size', 'class'])
  return <div {...rest} class={fieldClass(local) + ' ' + (local.class ?? '')} />
}
