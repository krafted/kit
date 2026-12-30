import { lazy, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { primitives } from '../../lib/primitives'
import { frameworks, type Framework } from '../../lib/frameworks'
import { FileIcon } from './FileIcon'
import { Code, TerminalCommand } from './Code'
import './manual.css'

type Source = { path: string; content: string; markup: string }
type Item = { files: Source[]; dependencies: string[] }

// Keep the larger highlighted source files out of the initial page bundle.
const manuals = new Map(
  ['composer', ...primitives].flatMap((component) =>
    frameworks.map(
      (fw) =>
        [
          component + '-' + fw.id,
          lazy(async () => {
            const key = component + '-' + fw.id
            const url = '/r/' + key + '.json'
            try {
              const { default: item } = await import(`../../../generated/${key}.json`)
              return { default: () => <Steps component={component} fw={fw} item={item} url={url} /> }
            } catch {
              return {
                default: () => (
                  <p role="status">
                    Could not load the source files. Open the <a href={url}>{fw.name} registry item</a>.
                  </p>
                ),
              }
            }
          }),
        ] as const,
    ),
  ),
)
export function Manual({ fw, component }: { fw: Framework; component: string }) {
  const Guide = manuals.get(component + '-' + fw.id)!
  return <Guide />
}
function Steps({ fw, url, item, component }: { fw: Framework; url: string; item: Item; component: string }) {
  return (
    <ol className="steps">
      <li>
        Install dependencies.
        <p>Run this from your project root. Omit any packages already installed in your {fw.name} app.</p>
        <TerminalCommand packages={item.dependencies.join(' ')} />
      </li>
      <li>
        Create <code>components/{component}</code>.<p>Save the following files in this folder.</p>
        <Files files={item.files.filter((file) => !file.path.startsWith('lib/'))} />
      </li>
      <li>
        Add the shared helpers.
        <p>
          Create <code>lib</code> inside the component folder. Copy all three files below, keeping their
          names. The styles are ready to use.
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
        <FileIcon name={file.path} />
        <span>{file.path}</span>
        <ChevronDown size={16} />
      </button>
      <div id={file.path}>
        <Code filename={file.path} value={file.content} markup={file.markup} numbered />
      </div>
    </div>
  )
}
