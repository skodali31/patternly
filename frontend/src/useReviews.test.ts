import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { api } from './api/client'
import { useReviews } from './useReviews'

afterEach(() => vi.restoreAllMocks())

test('loads when signed in, and again when the version changes', async () => {
  const reviews = vi.spyOn(api, 'reviews').mockResolvedValue({ due: [], upcoming: [] })
  const { result, rerender } = renderHook(({ v }) => useReviews(true, v), { initialProps: { v: 0 } })
  await waitFor(() => expect(result.current).toEqual({ due: [], upcoming: [] }))
  rerender({ v: 1 })
  await waitFor(() => expect(reviews).toHaveBeenCalledTimes(2))
})

test('asks for nothing when signed out', () => {
  const reviews = vi.spyOn(api, 'reviews')
  const { result } = renderHook(() => useReviews(false, 0))
  expect(result.current).toBeNull()
  expect(reviews).not.toHaveBeenCalled()
})
