import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import { Questionnaire } from './questionnaire'
import { createRoot } from 'react-dom/client'
questionnaireTests((host, p) => {
  const root = createRoot(host)
  root.render(<Questionnaire {...p} />)
  return () => root.unmount()
})
