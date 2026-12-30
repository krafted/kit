import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Framework } from '../../lib/frameworks'
import { Code, TerminalCommand } from './Code'
import './manual.css'

type Source = { path: string; content: string }
type Item = { files: Source[]; dependencies: string[] }

export function Manual({ fw }: { fw: Framework }) {
  const url = '/r/composer-' + fw.id + '.json'
  const [item, load] = useState<Item>()
  const [failed, fail] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.statusText)
        const result: Item = await response.json()
        if (!controller.signal.aborted) load(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [url])
  if (!item)
    return (
      <p role="status">
        {failed ? 'Could not load the source files. Open the ' : 'Loading the '}
        <a href={url}>{fw.name} registry item</a>.
      </p>
    )
  return <Steps fw={fw} url={url} item={item} />
}
function Steps({ fw, url, item }: { fw: Framework; url: string; item: Item }) {
  return (
    <ol className="steps">
      <li>
        Check the framework dependency.
        <p>
          Run this from your project root if <code>{item.dependencies[0]}</code> is missing. Skip this step if
          your {fw.name} app already includes it.
        </p>
        <TerminalCommand packages={item.dependencies.join(' ')} />
      </li>
      <li>
        Create <code>components/composer</code>.
        <p>Copy the component and stylesheet into this folder. The component imports the CSS directly.</p>
        <Files files={item.files.filter((file) => !file.path.startsWith('lib/'))} />
      </li>
      <li>
        Add the shared helpers.
        <p>
          Create <code>lib</code> inside the Composer folder. Copy all three files to enable keyboard
          shortcuts, resizing and the animated border.
        </p>
        <Files files={item.files.filter((file) => file.path.startsWith('lib/'))} />
      </li>
      <li>
        Check the import path.
        <p>
          The example below assumes <code>@</code> points to your source directory. Adjust it to match your
          project. Keep the relative imports inside the component unchanged.
        </p>
        <a href={url}>View the {fw.name} registry item</a>
      </li>
    </ol>
  )
}

function Files({ files }: { files: Source[] }) {
  return files.map((file) => <File key={file.path} file={file} />)
}
function File({ file }: { file: Source }) {
  const [open, set] = useState(false)
  return (
    <div className="manual-file" data-expanded={open}>
      <button aria-expanded={open} aria-controls={file.path} onClick={() => set(!open)}>
        {file.path}
        <ChevronDown size={16} />
      </button>
      <div id={file.path}>
        <Code filename={file.path} value={file.content} numbered />
      </div>
    </div>
  )
}
