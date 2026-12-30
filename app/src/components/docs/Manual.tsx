import { Fragment, lazy, useState } from 'react'
import { ChevronDown, Download } from 'lucide-react'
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
            const url = '/r/' + key + '.zip'
            try {
              const { default: item } = await import(`../../../generated/${key}.json`)
              return { default: () => <Steps component={component} fw={fw} item={item} url={url} /> }
            } catch {
              return {
                default: () => (
                  <p role="status">
                    Could not load the source files.{' '}
                    <a href={url} download>
                      Download the {fw.name} source
                    </a>
                    .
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
      {item.dependencies.length > 0 && (
        <li>
          Set up StyleX.
          <p>
            Install any missing packages, then follow the{' '}
            <a href="https://stylexjs.com/docs/learn/installation/">StyleX setup for your bundler</a> once per
            project.
          </p>
          <TerminalCommand packages={item.dependencies.join(' ')} />
        </li>
      )}
      <li>
        Add the component.
        <p>
          Unzip into <code>components/</code> or copy the files below, keeping the folder structure.{' '}
          {folders(component, item.files)}
        </p>
        <a className="source-download" href={url} download>
          <Download size={15} aria-hidden="true" />
          Download {fw.name} source
        </a>
        <Files files={item.files} />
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
        <span>
          {file.path.split(/(?<=\/)/).map((part, index) => (
            <Fragment key={index}>
              {part}
              <wbr />
            </Fragment>
          ))}
        </span>
        <ChevronDown size={16} />
      </button>
      <div id={file.path}>
        <Code filename={file.path} value={file.content} markup={file.markup} numbered />
      </div>
    </div>
  )
}

function folders(component: string, files: Source[]) {
  const names = [...new Set(files.map((file) => file.path.split('/')[0]))]
  if (!files[0].path.startsWith(component + '/'))
    return (
      <>
        Keep the files inside <code>{component}/</code>.
      </>
    )
  return (
    <>
      Keep these folders side by side in <code>components/</code> — {names.join(', ')}. Skip dependencies
      already installed.
    </>
  )
}
