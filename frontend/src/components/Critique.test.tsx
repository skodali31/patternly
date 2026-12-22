import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { attempt } from '../test/fixtures'
import Critique from './Critique'

test('failed try: ideas covered and the hint with its level', () => {
  render(<Critique attempt={attempt({ attempt: 2, hint_level: 2, hint: 'Think about the left end.' })} />)
  expect(screen.getByRole('heading', { name: 'Try 2: not yet' })).toBeInTheDocument()
  expect(screen.getByText('You covered 1 of 4 key ideas.')).toBeInTheDocument()
  expect(screen.getByText('Keeps a running count.')).toBeInTheDocument()
  expect(screen.getByText('Shape:')).toBeInTheDocument()
  expect(screen.getByText(/Think about the left end/)).toBeInTheDocument()
})

test('passed try: no hint', () => {
  render(<Critique attempt={attempt({ verdict: 'pass', hint: '', hint_level: null, ideas_hit: ['a', 'b'] })} />)
  expect(screen.getByRole('heading', { name: 'Try 1: you got it' })).toBeInTheDocument()
  expect(screen.queryByText(/Nudge|Shape|Strong clue/)).not.toBeInTheDocument()
})

test('an ungraded answer: says why, shows the hint, and no idea count', () => {
  render(<Critique attempt={attempt({ attempt: 3, verdict: 'ungraded', graded_by: 'offline' })} />)
  expect(screen.getByRole('heading', { name: 'Not graded' })).toBeInTheDocument()
  expect(screen.getByText(/couldn't be fully graded/)).toBeInTheDocument()
  expect(screen.getByText(/didn't use up a try/)).toBeInTheDocument()
  expect(screen.getByText(/What happens when the range breaks/)).toBeInTheDocument()
  expect(screen.queryByText(/key ideas|not yet|word matching/)).toBeNull()
  expect(screen.queryByText('Keeps a running count.')).toBeNull()
})

test('says when the word-matching grader was used', () => {
  const { rerender } = render(<Critique attempt={attempt()} />)
  expect(screen.queryByText(/simple word matching/)).toBeNull()
  rerender(<Critique attempt={attempt({ graded_by: 'offline' })} />)
  expect(screen.getByText(/simple word matching/)).toBeInTheDocument()
})
