import { ref, type Handle } from 'remix/component'
type CSSProperties = Record<string, string>
import {
  classes,
  connectQuestionnaire,
  icon,
  pageProps,
  shortcut,
  type QuestionnaireOptions,
  type Icon,
  type Choice,
} from '@kit/core/questionnaire'
import { Button } from '../button/button'
import { Tooltip } from '../tooltip/tooltip'
export type { Question, Choice, Answers, QuestionnaireOptions } from '@kit/core/questionnaire'
type Props = QuestionnaireOptions & { class?: string; className?: string }
export function Questionnaire(handle: Handle<Props>) {
  const attach = ref((el, signal) =>
    signal.addEventListener(
      'abort',
      connectQuestionnaire(el as HTMLElement, () => handle.props),
    ),
  )
  return () => (
    <div
      mix={attach}
      data-questionnaire=""
      class={[classes.root, handle.props.class ?? handle.props.className].join(' ')}
    >
      {handle.props.questions.map((_, i) => page(handle.props, i))}
    </div>
  )
}

function glyph(p: Props, key: Icon) {
  return <i data-q-icon="" aria-hidden="true" style={{ '--q-mask': icon(p, key) } as CSSProperties} />
}
function page(p: Props, i: number) {
  const v = pageProps(p, i)
  const q = v.q
  return (
    <div
      key={q.id}
      data-q-page={q.id}
      role="group"
      aria-label={v.count + ' · ' + q.prompt}
      data-multi={String(!!q.multiple)}
      hidden={i !== 0}
      tabIndex={i === 0 ? 0 : -1}
    >
      {header(p, v)}
      <div data-q-prompt="">{q.prompt}</div>
      {q.multiple && <div data-q-note="">Select all that apply</div>}
      {q.options.map((o, j) => option(p, o, j))}
      {footer(p, v)}
    </div>
  )
}
function footer(p: Props, v: ReturnType<typeof pageProps>) {
  return (
    <div data-q-footer="">
      {v.q.freeform !== false && (
        <label data-q-write="">
          {glyph(p, 'write')}
          <input aria-label={v.placeholder} placeholder={v.placeholder} />
        </label>
      )}
      <div data-q-actions="">
        <span data-act="skip">
          <Button size="sm" shape="pill" variant="outline">
            Skip
          </Button>
        </span>
        <span data-act="accept" data-q-accept="">
          <Button size="sm" shape="pill" variant="primary">
            {v.action}
          </Button>
        </span>
      </div>
    </div>
  )
}
function option(p: Props, o: Choice, j: number) {
  return (
    <div data-q-row="" key={o.value} class={classes.row}>
      <button
        data-answer=""
        type="button"
        value={o.value}
        disabled={o.disabled}
        aria-pressed="false"
        aria-label={j + 1 + '. ' + o.label}
        aria-keyshortcuts={shortcut(j)}
      >
        {j + 1}
      </button>
      <span data-q-label="">
        {o.label}
        {o.description && (
          <Tooltip.Root>
            <button type="button" data-q-info="" aria-label={'About ' + o.label}>
              {glyph(p, 'info')}
            </button>
            <Tooltip.Content>{o.description}</Tooltip.Content>
          </Tooltip.Root>
        )}
      </span>
      {o.recommended && <span data-q-badge="">Recommended</span>}
    </div>
  )
}

function header(p: Props, v: ReturnType<typeof pageProps>) {
  const i = v.index
  return (
    <div data-q-header="">
      {glyph(p, 'question')}
      <span>{v.title}</span>
      {v.pages && (
        <>
          <button type="button" data-act="previous" aria-label="Previous question" disabled={i === 0}>
            {glyph(p, 'previous')}
          </button>
          <span data-q-count="">{v.count}</span>
          <button type="button" data-act="next" aria-label="Next question" disabled={v.last}>
            {glyph(p, 'next')}
          </button>
        </>
      )}
      {p.onDismiss && (
        <button type="button" data-act="dismiss" aria-label="Close questionnaire">
          {glyph(p, 'close')}
        </button>
      )}
    </div>
  )
}
