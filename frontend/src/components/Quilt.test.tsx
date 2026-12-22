import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Quilt from './Quilt'

test('finished patterns are sewn in, the rest stay blank', () => {
  const { container } = render(
    <Quilt
      reviews={{
        due: [{ pattern: 'bfs', name: 'Breadth-first search', box: 1, due: '2026-11-12', last_outcome: 'missed' }],
        upcoming: [{ pattern: 'heap', name: 'Heap', box: 3, due: '2026-11-16', last_outcome: 'clean' }],
      }}
    />,
  )
  expect(screen.getByText('2 of 15 patterns')).toBeInTheDocument()
  expect(screen.getByText('Learned: Breadth-first search, Heap.')).toBeInTheDocument()
  expect(container.querySelectorAll('.patch')).toHaveLength(2)
  expect(container.querySelectorAll('.blank')).toHaveLength(13)
})

test('starts blank', () => {
  const { container } = render(<Quilt reviews={{ due: [], upcoming: [] }} />)
  expect(screen.getByText('0 of 15 patterns')).toBeInTheDocument()
  expect(screen.getByText(/sew in your first block/)).toBeInTheDocument()
  expect(container.querySelectorAll('.patch')).toHaveLength(0)
})
