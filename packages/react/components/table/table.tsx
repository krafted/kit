'use client'
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { classes, connectTable, type TableOptions } from '@kit/core/table'
export function Table({
  density,
  highlight,
  className = '',
  ...props
}: ComponentPropsWithoutRef<'table'> & TableOptions) {
  const table = useRef<HTMLTableElement>(null)
  useLayoutEffect(() => connectTable(table.current!), [])
  return (
    <table
      {...props}
      data-table=""
      data-density={density}
      data-highlight={highlight}
      className={classes.root + ' ' + className}
      ref={table}
    />
  )
}
