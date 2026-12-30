import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import { Questionnaire } from './questionnaire'
import { render, nothing } from 'lit'
questionnaireTests((host, p) => {
  render(Questionnaire(p), host)
  return () => {
    render(nothing, host)
  }
})
