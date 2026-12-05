import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Keeps a list page's filters and page number in the URL query string
 * (e.g. /candidates?community=litvish&page=3) instead of component state.
 *
 * Because the state lives in the URL, going to a detail page and back, or
 * refreshing, returns to exactly the same filters and page. Other query
 * params (like `candidate_id`) are left untouched.
 */
export function useUrlListState<F extends object>(empty: F) {
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsKey = searchParams.toString()

  // Memoised on the query string so effects depending on `filters` only
  // re-run when the URL really changes.
  const filters = useMemo(() => {
    const p = new URLSearchParams(paramsKey)
    const out: Record<string, string> = {}
    for (const key of Object.keys(empty)) out[key] = p.get(key) ?? ''
    return out as unknown as F
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey])

  const page = Math.max(1, Number(new URLSearchParams(paramsKey).get('page')) || 1)

  const update = useCallback(
    (patch: Record<string, string>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(patch)) {
            if (v) next.set(k, v)
            else next.delete(k)
          }
          return next
        },
        { replace: true }, // don't add a history entry per keystroke
      )
    },
    [setSearchParams],
  )

  const setFilter = <K extends keyof F & string>(key: K, value: F[K]) =>
    update({ [key]: String(value), page: '' })

  const setPage = (p: number) => update({ page: p > 1 ? String(p) : '' })

  const clearFilters = () =>
    update({ ...Object.fromEntries(Object.keys(empty).map((k) => [k, ''])), page: '' })

  return { filters, page, setFilter, setPage, clearFilters }
}
