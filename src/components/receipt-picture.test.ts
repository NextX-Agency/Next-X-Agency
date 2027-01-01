import { expect, it } from 'vitest'
import { wrap } from './receipt-picture'

it('breaks a line before it gets too wide and keeps every word', () => {
  const lines = wrap('Quoted separately: Campaign, Content creation', 20, (text) => text.length)
  expect(lines).toEqual(['Quoted separately:', 'Campaign, Content', 'creation'])
  expect(wrap('Supercalifragilistic', 5, (text) => text.length)).toEqual(['Supercalifragilistic'])
})
