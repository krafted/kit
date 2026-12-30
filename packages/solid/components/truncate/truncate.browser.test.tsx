import { truncateTests } from '../../../core/lib/truncate-contract'
import { Truncate } from './truncate'
import { render } from 'solid-js/web'
truncateTests((host, text) => render(() => <Truncate>{text}</Truncate>, host))
