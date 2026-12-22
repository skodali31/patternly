import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import ReviewQueue from './ReviewQueue'

test('lists due and upcoming patterns', () => {
  render(
    <ReviewQueue
      reviews={{
        due: [{ pattern: 'bfs', name: 'Breadth-first search', box: 1, due: '2026-11-12', last_outcome: 'missed' }],
        upcoming: [{ pattern: 'heap', name: 'Heap', box: 3, due: '2026-11-16', last_outcome: 'clean' }],
      }}
    />,
  )
  expect(screen.getByText('Breadth-first search')).toBeInTheDocument()
  expect(screen.getByText(/missed · box 1/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Coming up' })).toBeInTheDocument()
  expect(screen.getByText(/solved first try · box 3/)).toBeInTheDocument()
  expect(screen.getByText('Nov 16')).toBeInTheDocument()
})

test('hidden while loading and when nothing has been learned yet', () => {
  const { container, rerender } = render(<ReviewQueue reviews={null} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<ReviewQueue reviews={{ due: [], upcoming: [] }} />)
  expect(container).toBeEmptyDOMElement()
})
