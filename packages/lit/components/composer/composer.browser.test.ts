import { composerTests } from '../../../core/lib/contract'
import { render, nothing } from 'lit'
import { composer } from './composer'
composerTests((el, props) => {
  render(composer({ ...props, input: { label: 'Prompt' } }), el)
  return () => {
    render(nothing, el)
  }
})
