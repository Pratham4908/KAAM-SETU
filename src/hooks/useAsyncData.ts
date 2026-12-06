import { useCallback, useEffect, useState, type DependencyList } from 'react'
import type { AsyncViewState } from '../types'

interface AsyncDataResult<T> {
  data: T
  setData: React.Dispatch<React.SetStateAction<T>>
  status: AsyncViewState
  error: string | null
  refetch: () => void
}

/**
 * Reusable async data loader that tracks loading, ready, and error states safely
 * without synchronous setState calls inside useEffect.
 */
export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  initialData: T,
  deps: DependencyList
): AsyncDataResult<T> {
  const [data, setData] = useState<T>(initialData)
  const [status, setStatus] = useState<AsyncViewState>('loading')
  const [error, setError] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)

  const refetch = useCallback(() => {
    setStatus('loading')
    setError(null)
    setReloadNonce((n) => n + 1)
  }, [])

  useEffect(() => {
    let active = true

    Promise.resolve()
      .then(() => fetcher())
      .then(
        (result) => {
          if (!active) return
          setData(result)
          setStatus('ready')
          setError(null)
        },
        (err: unknown) => {
          if (!active) return
          setStatus('error')
          setError(err instanceof Error ? err.message : 'Unable to load data.')
        }
      )

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadNonce])

  return { data, setData, status, error, refetch }
}
