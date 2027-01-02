import '../../theme.css'
import './field.gen.css'
import { classes } from './field.gen'
export type FieldOptions = { size?: 'sm' | 'md' | 'lg' }
export function fieldClass({ size = 'md' }: FieldOptions = {}) {
  return classes.root + ' kit-field kit-field-' + size
}
