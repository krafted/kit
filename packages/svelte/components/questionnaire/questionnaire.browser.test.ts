import { questionnaireTests } from '../../../core/lib/questionnaire-contract'
import { Questionnaire } from './questionnaire'
import { mount, unmount } from 'svelte'
questionnaireTests((host, p) => {
  const view = mount(Questionnaire, { target: host, props: p })
  return () => {
    void unmount(view)
  }
})
