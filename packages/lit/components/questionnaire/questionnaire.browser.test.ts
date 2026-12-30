import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import './questionnaire'
import { html, render, nothing } from 'lit'
questionnaireTests((host, p) => {
  render(
    html`<kit-questionnaire
      .questions=${p.questions}
      @answers-submit=${(e: CustomEvent) => p.onSubmit?.(e.detail)}
    ></kit-questionnaire>`,
    host,
  )
  return () => {
    render(nothing, host)
  }
})
