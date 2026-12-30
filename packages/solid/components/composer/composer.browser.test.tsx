import { composerTests } from '../../../core/lib/contract'
import { render } from 'solid-js/web'
import { Composer } from './composer'
composerTests((el, props) => render(() => <Composer {...props} input={{ 'aria-label': 'Prompt' }} />, el))
