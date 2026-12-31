import { cloneElement, isValidElement, type HTMLAttributes, type Ref } from 'react'

type Props = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }

function attach(ref: Ref<HTMLElement>, node: HTMLElement | null) {
  if (typeof ref === 'function') return ref(node)
  if (ref) ref.current = node
}

function combine(first: Props['ref'], second: Props['ref']): Props['ref'] {
  if (!first) return second
  if (!second) return first
  return (node) => {
    const release = [first, second].map((ref) => attach(ref, node) ?? (() => attach(ref, null)))
    return () => release.forEach((cleanup) => cleanup())
  }
}

function compose(inner: unknown, outer: unknown) {
  if (typeof inner !== 'function' || typeof outer !== 'function') return inner
  return (...args: unknown[]) => {
    inner(...args)
    outer(...args)
  }
}

export function buttonChild({ children, ...props }: Props) {
  if (!isValidElement<Props>(children)) throw new Error('Button asChild requires one element')
  const child = children.props
  return cloneElement(children, {
    ...props,
    ...child,
    ...handlers(props, child),
    ref: combine(props.ref, child.ref),
    style: { ...props.style, ...child.style },
    className: [props.className, child.className].filter(Boolean).join(' '),
  })
}

function handlers(props: Props, child: Props) {
  const events: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(child)) {
    if (/^on[A-Z]/.test(key)) events[key] = compose(value, props[key as keyof Props])
  }
  return events
}
