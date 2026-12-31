import { useEffect, useState } from 'react'
import { listAssets, type AssetFilters, type AssetPage } from '../api/assets'
import { useAuth } from './useAuth'

interface Result {
  filters: AssetFilters
  revision: number
  owner: number
  page: AssetPage | null
}

export function useAssets(filters: AssetFilters) {
  const { token, user } = useAuth()
  const owner = user?.id
  const [result, setResult] = useState<Result>()
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!token || !owner) return
    const controller = new AbortController()
    function finish(page: AssetPage | null) {
      if (!controller.signal.aborted && owner) {
        setResult({ filters, revision, owner, page })
      }
    }
    listAssets(token, filters, controller.signal).then(finish, () =>
      finish(null),
    )
    return () => controller.abort()
  }, [filters, owner, token, revision])

  const current =
    result?.filters === filters &&
    result.revision === revision &&
    result.owner === owner
  return {
    page: current ? result.page : null,
    error: current && result.page === null,
    reload: () => setRevision((value) => value + 1),
  }
}
