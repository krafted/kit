import type { ComponentProps } from 'react'
import { fieldClass, type FieldOptions } from '@kit/core/field'
export function Field({ size, className = '', ...props }: ComponentProps<'div'> & FieldOptions) {
  return <div {...props} className={fieldClass({ size }) + ' ' + className} />
}
