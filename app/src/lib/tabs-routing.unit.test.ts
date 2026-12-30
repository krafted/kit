import { expect, it } from 'vitest'
import { tabsSearch } from './tabs-routing'
it('accepts the reviews deep link and defaults unknown values to My PRs', () => {
  expect(tabsSearch({ tab: 'reviews' })).toEqual({ tab: 'reviews' })
  expect(tabsSearch({ tab: ['reviews'] })).toEqual({})
  expect(tabsSearch({ tab: 'missing' })).toEqual({})
  expect(tabsSearch({})).toEqual({})
})
