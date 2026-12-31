import { Table as KitTable } from '@kit/react/table'
import generated from '../../../../../generated/api.json'
import { useFramework } from '../../../../lib/preferences'
import { initial, description, type Page, type Part, type Field } from './fields'
import './api.css'

const catalog: Record<string, Record<string, Part[]>> = generated
const guidance: Record<string, string> = {
  react: 'Use JSX props and React event handlers. Native controls also accept their HTML attributes.',
  vue: 'Use kebab-case in templates. @ marks an emitted or native event and # marks a slot. Bind callback props with v-bind.',
  lit: 'Use .property for JavaScript values and ?attribute for booleans. Read custom event payloads from event.detail. Attributes appear below their property names.',
  remix: 'Use mix with on() for native listeners. Pass named callback props directly.',
  solid: 'Pass reactive values as JSX props. Handlers receive native browser events.',
  svelte: 'Pass children as snippets and callbacks as props. Native event attributes use lowercase names.',
}
export function ApiReference({ component: slug }: { component: string }) {
  const [fw] = useFramework()
  const group = catalog[slug]
  const parts = group[fw.id]
  return (
    <section className="api-reference" data-api-framework={fw.id}>
      <h2 id="api-reference">API reference</h2>
      <p>
        <strong>{fw.name}</strong> · {guidance[fw.id]}
      </p>
      {parts.concat(group.types).map((part) => (
        <Table key={part.name} page={{ slug, framework: fw.id, part }} />
      ))}
    </section>
  )
}

function Table({ page }: { page: Page }) {
  const { part } = page
  const id = 'api-' + part.id.toLowerCase()
  return (
    <section aria-labelledby={id}>
      <h3 id={id}>
        <a href={'#' + id}>
          <code>{part.name}</code>
        </a>
      </h3>
      <Surface page={page} />
      {part.fields.length > 0 && (
        <KitTable aria-labelledby={id}>
          <thead>
            <tr>
              <th scope="col">{part.element === 'type' ? 'Field' : 'Member'}</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
            </tr>
          </thead>
          <tbody>
            {part.fields.map((field) => (
              <Row key={field.name} page={page} field={field} />
            ))}
          </tbody>
        </KitTable>
      )}
    </section>
  )
}
function Surface({ page }: { page: Page }) {
  const { element, content } = page.part
  if (element === 'type') return typeDefinition(content)
  if (page.framework === 'lit')
    return <div className="api-element">Custom element · &lt;{page.part.name}&gt;</div>
  return nativeElement(page)
}
function nativeElement({ part }: Page) {
  if (!part.fields.length) return <p>Renders a separator with no component props.</p>
  return <div className="api-element">Element · {part.element}</div>
}
function typeDefinition(content?: string) {
  return content ? (
    <p>
      <code>{content}</code>
    </p>
  ) : null
}
const propertyOnly = [
  'onTokenClick',
  'onSelect',
  'icons',
  'items',
  'order',
  'defaultOrder',
  'search',
  'renderIcon',
  'questions',
  'parts',
]
function attribute({ framework, part }: Page, key: string) {
  if (framework !== 'lit' || part.element === 'type') return
  return litAttribute(key)
}
function litAttribute(key: string) {
  if (propertyOnly.includes(key)) return 'Property only'
  const attr = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
  if (attr !== key) return attr
}
function Row({ page, field }: { page: Page; field: Field }) {
  const note = description(page, field.name)
  const attr = attribute(page, field.name)
  const value = initial(page, field)
  return (
    <tr>
      <th scope="row">
        <code>{field.name}</code>
        {attr && <span className="api-note">{attr}</span>}
      </th>
      <td>
        <code>{field.type}</code>
        {note && <span className="api-note">{note}</span>}
      </td>
      <td data-default={hasDefault(value)}>{value}</td>
    </tr>
  )
}

function hasDefault(value: string) {
  return ['Required', '—'].includes(value) ? undefined : ''
}
