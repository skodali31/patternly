import { expect, test } from 'vitest'
import yaml from '../../content/patterns.yaml?raw'
import { BLOCKS, findBlock } from './quilt'

test('every pattern in the content has its own block, with the same name', () => {
  const patterns = [...yaml.matchAll(/^- id: (.+)\n {2}name: (.+)$/gm)].map(([, id, name]) => ({ id, name }))
  expect(patterns.length).toBeGreaterThan(0)
  const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id)
  expect(BLOCKS.map(({ id, name }) => ({ id, name })).sort(byId)).toEqual(patterns.sort(byId))
})

test('blocks are found by id or by name, and an unknown pattern gets a plain one', () => {
  expect(findBlock('heap')).toBe(findBlock('Heap'))
  expect(findBlock('something-new').id).toBe('plain')
  expect(findBlock('something-new').shapes.length).toBeGreaterThan(0)
})
