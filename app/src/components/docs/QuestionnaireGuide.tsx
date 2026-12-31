import { ApiReference } from './components/api/ApiReference'
import { Example } from './examples/Example'
import { useState } from 'react'
import { Questionnaire, type Answers, type Question } from '@kit/react/questionnaire'
import { Button } from '@kit/react/button'
import { RotateCcw } from 'lucide-react'
import { Stage } from '../Demo'
import { useDemo } from '../../lib/useDemo'
import { Hint } from '../Hint'
import { Choice, PreviewControls } from './PreviewControls'
import './questionnaire.css'
const theme: Question = {
  id: 'theme',
  prompt: 'Which theme should the screenshot preview use?',
  options: [
    { label: 'Dark', value: 'Dark', description: 'Use a dark background and light text.', recommended: true },
    { label: 'Light', value: 'Light', description: 'Use a light background and dark text.' },
  ],
}
const alerts: Question = {
  id: 'channels',
  prompt: 'Which surfaces should send notifications?',
  multiple: true,
  options: [
    { label: 'Terminal', value: 'Terminal', description: 'Show updates in your terminal.' },
    { label: 'Agent', value: 'Agent', description: 'Post a message in the conversation.' },
    { label: 'Tray', value: 'Tray', description: 'Show desktop notifications.' },
  ],
}
const detail: Question = {
  id: 'time',
  prompt:
    'Imagine you unexpectedly have a month free from your usual responsibilities. How would you spend your days, and what would you like to remember or have made by the end of the month?',
  options: [
    {
      label:
        'Explore a place I’ve never visited, staying long enough to establish a daily routine and get to know the neighborhood.',
      value: 'Explore',
    },
    {
      label:
        'Make something meaningful, like a collection of stories or the first version of an app I’ve wanted to build for years.',
      value: 'Create',
    },
    {
      label:
        'Slow down and reconnect with people I care about, leaving plenty of unstructured time in each day.',
      value: 'Reconnect',
    },
  ],
}
const samples = { steps: [theme, alerts], single: [theme], multiple: [alerts, theme], long: [detail] }
function summary(answers: Answers) {
  const names = Object.values(answers)
    .flatMap((a) => [...a.values, a.text])
    .filter(Boolean)
  return names.join(' · ') || 'Skipped'
}
function useSurvey() {
  const [kind, setKind] = useState<keyof typeof samples>('steps')
  const [mode, setMode] = useState<'standalone' | 'composer'>('standalone')
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState('')
  const d = useDemo([])
  function reset() {
    setResult('')
    setVersion((v) => v + 1)
    d.say('')
  }
  function finish(value: string) {
    setResult(value)
    d.say(value)
  }
  const survey = (
    <Example key={version}>
      <Questionnaire
        key={version}
        questions={samples[kind]}
        onSubmit={(values) => finish(summary(values))}
        onDismiss={() => finish('Dismissed')}
      />
    </Example>
  )
  return { d, survey, kind, setKind, mode, setMode, result, reset }
}
function available(result: string, survey: React.ReactNode) {
  return result ? null : survey
}
function SurveyStage({ d, survey, mode, result, reset }: ReturnType<typeof useSurvey>) {
  if (mode === 'composer')
    return <Stage d={d} glow={false} selected="default" addon={available(result, survey)} />
  return (
    <div className="q-stage">
      {result ? (
        <div className="q-result" role="status">
          {result}
          <Example>
            <Button variant="outline" size="sm" onClick={reset}>
              Start again
            </Button>
          </Example>
        </div>
      ) : (
        survey
      )}
    </div>
  )
}
export function QuestionnairePreview() {
  const state = useSurvey()
  const { kind, setKind, mode, setMode, reset } = state
  return (
    <div className="q-demo">
      <SurveyStage {...state} />
      <PreviewControls>
        <Choice
          label="Example"
          value={kind}
          options={['steps', 'single', 'multiple', 'long'] as const}
          change={(v) => {
            setKind(v)
            reset()
          }}
        />
        <Choice
          label="Layout"
          value={mode}
          options={['standalone', 'composer'] as const}
          change={(v) => {
            setMode(v)
            reset()
          }}
        />
        <Hint label="Reset example">
          <Button size="sm" shape="square" variant="outline" aria-label="Reset example" onClick={reset}>
            <RotateCcw size={14} />
          </Button>
        </Hint>
      </PreviewControls>
    </div>
  )
}
export function QuestionnaireGuide() {
  return (
    <>
      <h2 id="composition">Composition</h2>
      <p>
        Give each question a unique ID and each option a distinct value. Put Questionnaire inside{' '}
        <code>Composer.Addon</code> to share the composer’s surface. The freeform field handles Enter without
        sending the chat draft.
      </p>
      <ApiReference component="questionnaire" />
      <p>
        Each entry in <code>questions</code> takes <code>id</code>, <code>prompt</code> and{' '}
        <code>options</code>. Add a <code>description</code> for an info tooltip, <code>recommended</code> for
        a badge or <code>disabled</code> to rule out an option.
      </p>
      <p>
        Choose <code>multiple</code> for checklists. Set <code>placeholder</code> to customize the response
        field or <code>freeform</code> to false to hide it. Override the heading with <code>label</code> and
        Lucide glyphs with <code>icons</code>.
      </p>
      <p>
        <code>onSubmit</code> receives answers keyed by question ID, with selected <code>values</code> and
        freeform <code>text</code>. Skip clears the current response. Unanswered questions are omitted. Use{' '}
        <code>onDismiss</code> for the close button and <code>onPageChange</code> for the zero-based page
        index. Lit emits <code>answers-submit</code> and <code>page-change</code> with the answers or index in{' '}
        <code>event.detail</code>. Set <code>dismissible</code> to show the close button and listen for{' '}
        <code>dismiss</code>.
      </p>
      <h2 id="accessibility">Accessibility</h2>
      <p>
        Focus the questionnaire and use 1–9 to choose an option. A single choice flashes briefly and advances
        after 360 ms. For multiple selections, use Next when ready. Left and Right revisit questions. Inside
        the response field, arrows move the caret and Enter accepts the response or submits on the last page.
      </p>
    </>
  )
}
