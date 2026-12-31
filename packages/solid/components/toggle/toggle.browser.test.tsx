import { toggleTests } from '../../../core/lib/toggle-contract'
import { Toggle } from './toggle'
import { render } from 'solid-js/web'
toggleTests((host) => {
  return render(() => <Toggle aria-label="Alerts" name="alerts" />, host)
})
