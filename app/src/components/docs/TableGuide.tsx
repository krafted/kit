import { useState } from 'react'
import { Table } from '@kit/react/table'
import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { Choice, PreviewControls } from './PreviewControls'

const densities = ['compact', 'default', 'spacious'] as const
const modes = ['auto', 'row', 'column', 'none'] as const

export function TablePreview() {
  const [density, space] = useState<(typeof densities)[number]>('default')
  const [highlight, select] = useState<(typeof modes)[number]>('auto')
  return (
    <div className="table-demo">
      <Example>
        <Table density={density} highlight={highlight} aria-label="Projects">
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Status</th>
              <th scope="col" align="right">
                Files
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Atlas</td>
              <td>Active</td>
              <td align="right">128</td>
            </tr>
            <tr>
              <td>Bloom</td>
              <td>In review</td>
              <td align="right">42</td>
            </tr>
            <tr>
              <td>Harbor</td>
              <td>Draft</td>
              <td align="right">9</td>
            </tr>
          </tbody>
        </Table>
      </Example>
      <PreviewControls>
        <Choice label="Density" options={densities} value={density} change={space} />
        <Choice label="Highlight" options={modes} value={highlight} change={select} />
      </PreviewControls>
    </div>
  )
}
export function TableGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Use native table sections, rows and cells. In Lit, place a native <code>table</code> directly inside{' '}
        <code>kit-table</code>. Align numbers to the end with CSS <code>text-align: end</code> on the cells
        and their header.
      </p>
      <p>
        Table inherits the surrounding font. Set <code>--table-font</code> or{' '}
        <code>--table-heading-font</code> to a CSS font shorthand such as <code>14px/1.5 monospace</code> to
        customize either one.
      </p>
      <p>
        Point at a heading to follow a column or move through the body to follow rows. Touch and slide to
        preview cells. Lifting your finger clears the highlight.
      </p>
      <ApiReference component="table" />
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Describe the table with a caption or accessible name. Set <code>scope</code> on headers to{' '}
        <code>col</code> or <code>row</code>. Focusing a link or button in a cell also highlights its row or
        column.
      </p>
    </>
  )
}
