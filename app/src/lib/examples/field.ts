import { js, type Example } from './native'
export const topics = ['Weekly digest', 'Every update', 'Only mentions']
export const access = ['Can view', 'Can edit']
export const message = 'Enter a valid email address.'
export const layout = { display: 'grid', gap: '16px', width: 'min(100%, 340px)' }
export const actions = { display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'end' }

function fields(e: Example) {
  const t = e.tag
  const size = e.options.Size
  const wrap = (...content: string[]) => t('Field', { size }, ...content)
  const label = (...content: string[]) => t('label', {}, ...content)
  return choices(e, wrap, label)
}
type Wrap = (...children: string[]) => string
function choices(e: Example, wrap: Wrap, label: Wrap) {
  const t = e.tag
  if (e.options.Example === 'files')
    return [
      wrap(label('Attachment', t('input', { type: 'file', name: 'attachment' }))),
      wrap(
        label('Notes', t('textarea', { name: 'notes', rows: 3, placeholder: 'Add a short description…' })),
      ),
    ]
  if (e.options.Example === 'access')
    return [
      wrap(
        t(
          'fieldset',
          {},
          t('legend', {}, 'Project access'),
          ...access.map((value) =>
            label(t('input', { type: 'radio', name: 'access', value, required: true }), value),
          ),
        ),
      ),
      wrap(
        label(
          'Seat limit',
          t('input', { name: 'seats', type: 'number', min: '1', max: '10', placeholder: '1–10' }),
        ),
      ),
    ]
  return updates(t, wrap, label)
}
function updates(t: Example['tag'], wrap: Wrap, label: Wrap) {
  return [
    wrap(
      label(
        'Email address',
        t('input', {
          name: 'email',
          type: 'email',
          placeholder: 'you@example.com',
          required: true,
          'aria-describedby': 'email-error',
        }),
      ),
      t('small', { 'data-error': '', id: 'email-error' }, message),
    ),
    wrap(
      label(
        'Notifications',
        t('select', { name: 'frequency' }, ...topics.map((text) => t('option', {}, text))),
      ),
    ),
    wrap(label(t('input', { name: 'replies', type: 'checkbox' }), 'Include replies')),
  ]
}
function style(obj: Record<string, string>) {
  return Object.entries(obj)
    .map(([k, v]) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) + ':' + v)
    .join(';')
}
function handlers(e: Example) {
  const type = e.lang === 'react' ? 'React.FormEvent<HTMLFormElement>' : 'Event'
  e.data.push(`
function validate(event: ${type}) {
  event.preventDefault()
  const form = event.currentTarget as HTMLFormElement
  form.querySelector("output")!.value = "Looks good"
}

function clearStatus(event: ${e.lang === 'react' ? 'React.FormEvent<HTMLFieldSetElement>' : 'Event'}) {
  const group = event.currentTarget as HTMLFieldSetElement
  group.querySelector("output")!.value = ""
}`)
}
export function field(e: Example) {
  handlers(e)
  const t = e.tag
  return t(
    'form',
    { style: style(layout), onSubmit: js('validate') },
    t(
      'fieldset',
      {
        style: 'display:contents',
        onInput: js('clearStatus'),
        disabled: e.options.State === 'disabled' ? true : undefined,
      },
      ...fields(e),
      t(
        'div',
        { style: style(actions) },
        t('output', { style: 'margin-inline-end:auto;color:var(--success);font-size:var(--text-sm)' }),
        t('Button', { type: 'reset', variant: 'ghost' }, 'Reset'),
        t('Button', { type: 'submit' }, 'Validate'),
      ),
    ),
  )
}
