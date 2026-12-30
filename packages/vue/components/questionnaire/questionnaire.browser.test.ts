import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import { Questionnaire } from './questionnaire'
import { createApp, h } from 'vue'
questionnaireTests((host, p) => {
  const app = createApp(() => h(Questionnaire, { ...p }))
  app.mount(host)
  return () => app.unmount()
})
