import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import { Questionnaire } from './questionnaire'
import { render } from 'solid-js/web'
questionnaireTests((host, p) => render(() => <Questionnaire {...p} />, host))
