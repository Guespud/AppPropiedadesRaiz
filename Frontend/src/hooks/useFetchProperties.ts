import { useEffect, useMemo } from 'react'
import type { Filters } from '../components/FilterBar'
import { useFetch } from '../api/useFetch'
import { ENDPOINTS } from '../api/endpoints'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setData, setError, setFilters as setFiltersAction, setLoading } from '../store/properties/propertiesSlice'

function buildQuery(filters: Filters, page: number): string {
  const params = new URLSearchParams()
  const add = (k: string, v?: string | number) => {
    if (v === undefined || v === null) return
    const s = String(v).trim()
    if (s.length === 0) return
    params.set(k, s)
  }
  add('name', filters.name)
  add('addressProperty', filters.addressProperty)
  if (typeof filters.minPrice === 'number') add('minPrice', filters.minPrice)
  if (typeof filters.maxPrice === 'number') add('maxPrice', filters.maxPrice)
  add('page', page)
  const qs = params.toString()
  return qs ? `${ENDPOINTS.properties}?${qs}` : ENDPOINTS.properties
}

export function useFetchProperties(filters: Filters) {
  const dispatch = useAppDispatch()
  const { currentPage } = useAppSelector(s => s.properties)

  useEffect(() => {
    dispatch(setFiltersAction(filters))
  }, [dispatch, filters])

  const urlWithFilters = useMemo(() => buildQuery(filters, currentPage), [filters, currentPage])

  const { data, isLoading, error } = useFetch(urlWithFilters)

  useEffect(() => {
    dispatch(setLoading(isLoading))
  }, [isLoading, dispatch])

  useEffect(() => {
    if (data != null) {
      dispatch(setData({ raw: data, filters }))
    }
  }, [data, filters, dispatch])

  useEffect(() => {
    if (error) {
      const message = (error as Error).message ?? 'Error obteniendo propiedades'
      dispatch(setError(String(message)))
    }
  }, [error, dispatch])

  return { data, isLoading, error }
}
