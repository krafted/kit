import { mount } from 'svelte'
import Workbench from './Workbench.test.svelte'
export function mountWorkbench(target: HTMLElement) {
  return mount(Workbench, { target }).set
}
