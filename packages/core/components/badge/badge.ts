import '../../theme.css'
import { classes } from './badge.gen'
import './badge.gen.css'
export type BadgeOptions = { variant?: keyof typeof classes }
export function badgeVariants({ variant = 'default' }: BadgeOptions = {}) {
  return classes[variant]
}
