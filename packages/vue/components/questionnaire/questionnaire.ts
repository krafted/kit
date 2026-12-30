import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import {
  classes,
  connectQuestionnaire,
  icon,
  pageProps,
  shortcut,
  type QuestionnaireOptions as Props,
  type Icon,
  type Choice,
} from '@kit/core/questionnaire'
import { Button } from '../button/button'
import { Tooltip } from '../tooltip/tooltip'
export type { Question, Choice, Answers, QuestionnaireOptions } from '@kit/core/questionnaire'
export const Questionnaire = defineComponent({
  props: {
    questions: { type: Array as PropType<Props['questions']>, required: true },
    label: String,
    icons: Object as PropType<Props['icons']>,
    onDismiss: Function as PropType<Props['onDismiss']>,
    onPageChange: Function as PropType<Props['onPageChange']>,
    onSubmit: Function as PropType<Props['onSubmit']>,
  },
  setup(p) {
    const root = ref<HTMLElement>()
    let release: () => void
    onMounted(() => {
      release = connectQuestionnaire(root.value!, () => p)
    })
    onBeforeUnmount(() => release())
    return () =>
      h(
        'div',
        { ref: root, 'data-questionnaire': '', class: classes.root },
        p.questions.map((_, i) => page(p, i)),
      )
  },
})
function glyph(p: Props, key: Icon) {
  return h('i', { 'data-q-icon': '', 'aria-hidden': 'true', style: { '--q-mask': icon(p, key) } })
}
function page(p: Props, i: number) {
  const v = pageProps(p, i),
    q = v.q
  return h(
    'div',
    {
      key: q.id,
      'data-q-page': q.id,
      role: 'group',
      'aria-label': v.count + ' · ' + q.prompt,
      'data-multi': String(!!q.multiple),
      hidden: i !== 0,
      tabindex: i === 0 ? 0 : -1,
    },
    [
      header(p, v),
      h('div', { 'data-q-prompt': '' }, q.prompt),
      q.multiple && h('div', { 'data-q-note': '' }, 'Select all that apply'),
      ...q.options.map((o, j) => option(p, o, j)),
      footer(p, v),
    ],
  )
}
type Page = ReturnType<typeof pageProps>
function header(p: Props, v: Page) {
  const nav = (act: string, key: Icon, label: string, disabled = false) =>
    h('button', { type: 'button', 'data-act': act, 'aria-label': label, disabled }, glyph(p, key))
  return h('div', { 'data-q-header': '' }, [
    glyph(p, 'question'),
    h('span', v.title),
    v.pages && [
      nav('previous', 'previous', 'Previous question', v.index === 0),
      h('span', { 'data-q-count': '' }, v.count),
      nav('next', 'next', 'Next question', v.last),
    ],
    p.onDismiss && nav('dismiss', 'close', 'Close questionnaire'),
  ])
}
function footer(p: Props, v: Page) {
  return h('div', { 'data-q-footer': '' }, [
    v.q.freeform !== false &&
      h('label', { 'data-q-write': '' }, [
        glyph(p, 'write'),
        h('input', { 'aria-label': v.placeholder, placeholder: v.placeholder }),
      ]),
    h('div', { 'data-q-actions': '' }, [
      h('span', { 'data-act': 'skip' }, [
        h(Button, { variant: 'outline', shape: 'pill', size: 'sm' }, () => 'Skip'),
      ]),
      h('span', { 'data-act': 'accept', 'data-q-accept': '' }, [
        h(Button, { variant: 'primary', shape: 'pill', size: 'sm' }, () => v.action),
      ]),
    ]),
  ])
}
function option(p: Props, o: Choice, j: number) {
  return h('div', { key: o.value, 'data-q-row': '', class: classes.row }, [
    h(
      'button',
      {
        'data-answer': '',
        type: 'button',
        value: o.value,
        disabled: o.disabled,
        'aria-pressed': 'false',
        'aria-label': j + 1 + '. ' + o.label,
        'aria-keyshortcuts': shortcut(j),
      },
      j + 1,
    ),
    h('span', { 'data-q-label': '' }, [
      o.label,
      o.description &&
        h(Tooltip.Root, {}, () => [
          h('button', { type: 'button', 'data-q-info': '', 'aria-label': 'About ' + o.label }, [
            glyph(p, 'info'),
          ]),
          h(Tooltip.Content, {}, () => o.description),
        ]),
    ]),
    o.recommended && h('span', { 'data-q-badge': '' }, 'Recommended'),
  ])
}
