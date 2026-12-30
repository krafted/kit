import { Button } from '@kit/react/button'
import { Command, type CommandItem } from '@kit/react/command'
import { Kbd } from '@kit/react/kbd'
import { Search, FileText, Hash } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { themePage, componentPages, utilityPages, headings, slug } from '../../lib/docs-navigation'
import { Hint } from '../Hint'
import './search.css'

function group(group: string, links: readonly { title: string; href: string }[]) {
  return links.map(({ title, href }) => ({ label: title, id: href, group }))
}
function destinations(name?: string) {
  const sections = name ? headings(name).map((title) => ({ title, href: '#' + slug(title) })) : []
  return [
    ...group('Pages', [
      { title: 'Introduction', href: '/' },
      componentPages[0],
      themePage,
      { title: 'Registry', href: '/r/registry.json' },
    ]),
    ...group('Components', componentPages.slice(1)),
    ...group('Utils', utilityPages),
    ...group('On this page', sections),
  ]
}
function icon(item: CommandItem) {
  return item.id.startsWith('#') ? <Hash /> : <FileText />
}
function shortcut(event: KeyboardEvent) {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
}
export function DocsSearch({ name }: { name?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [open, set] = useState(false)
  const show = useCallback(() => {
    document.querySelector<HTMLElement>('#sections:popover-open')?.hidePopover()
    ref.current!.showModal()
    set(true)
  }, [])
  useShortcut(ref, show)
  useEffect(() => {
    if (open) ref.current!.querySelector('input')?.focus()
  }, [open])
  function select(item: CommandItem) {
    ref.current!.close()
    window.location.assign(item.id)
  }
  return (
    <>
      <Trigger show={show} open={open} />
      <dialog
        className="docs-search"
        aria-label="Search"
        ref={ref}
        onClose={() => set(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) ref.current!.close()
        }}
      >
        {open && (
          <Command
            items={destinations(name)}
            renderIcon={icon}
            label="Search"
            placeholder="Search documentation…"
            onSelect={select}
            onDismiss={() => ref.current!.close()}
          />
        )}
      </dialog>
    </>
  )
}

function Trigger({ show, open }: { show: () => void; open: boolean }) {
  return (
    <Hint label="Search">
      <Button
        variant="ghost"
        shape="square"
        className="find"
        aria-expanded={open}
        aria-label="Search"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+k Control+k"
        onClick={show}
      >
        <Search size={17} aria-hidden />
        <span>Search</span>
        <span className="search-keys">
          <Kbd keys={['Command', 'K']} />
        </span>
      </Button>
    </Hint>
  )
}

function useShortcut(ref: React.RefObject<HTMLDialogElement | null>, show: () => void) {
  useEffect(() => {
    function toggle(event: KeyboardEvent) {
      if (!shortcut(event)) return
      event.preventDefault()
      if (ref.current!.open) ref.current!.close()
      else show()
    }
    window.addEventListener('keydown', toggle)
    return () => window.removeEventListener('keydown', toggle)
  }, [ref, show])
}
