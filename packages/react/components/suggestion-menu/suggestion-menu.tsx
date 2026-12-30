'use client'
import { useLayoutEffect, useRef } from 'react'
import { connectSuggestions, type SuggestionOptions } from '@kit/core/suggestion-menu'
export type { Suggestion, SuggestionOptions } from '@kit/core/suggestion-menu'
export function SuggestionMenu(props: SuggestionOptions) {
  const root = useRef<HTMLDivElement>(null)
  const current = useRef(props)
  useLayoutEffect(() => {
    current.current = props
  })
  useLayoutEffect(() => connectSuggestions(root.current!, () => current.current), [])
  return <div ref={root} data-suggestions="" hidden />
}
