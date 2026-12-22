import { useEffect, useState } from 'react'
import { api } from './api/client'
import type { Reviews } from './api/types'

/** The patterns the learner has finished, due and upcoming. Reloads when `version` changes; null until loaded. */
export function useReviews(signedIn: boolean, version: number): Reviews | null {
  const [reviews, setReviews] = useState<Reviews | null>(null)

  useEffect(() => {
    if (!signedIn) return
    let live = true
    api.reviews().then(
      (r) => live && setReviews(r),
      () => {},
    )
    return () => {
      live = false
    }
  }, [signedIn, version])

  return signedIn ? reviews : null
}
