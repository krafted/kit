import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { render } from 'solid-js/web'
truncateTests((host, text, options) => render(() => <Truncate {...options}>{text}</Truncate>, host))
