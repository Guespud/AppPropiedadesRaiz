import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import type { Property } from '../../components/PropertyCard'
import { useFetchProperties } from '../useFetchProperties'
import type { Filters } from '../../components/FilterBar'

export function useHomePage() {
  const navigate = useNavigate()
  const location = useLocation()

  const arrivalState = (location.state as { showLoader?: boolean } | null | undefined)
  const [entryLoader, setEntryLoader] = useState<boolean>(Boolean(arrivalState?.showLoader))

  const [filters, setFilters] = useState<Filters>({ name: '', addressProperty: '' })
  const { isLoading } = useFetchProperties(filters)

  const { list } = useSelector((state: { properties: { list: Property[] } }) => state.properties)

  const form = useForm<Filters>({
    defaultValues: { name: '', addressProperty: '', minPrice: undefined, maxPrice: undefined },
  })

  const onSubmit = useCallback((values: Filters) => {
    const parseNum = (v: unknown): number | undefined => {
      if (v === '' || v === null || v === undefined) return undefined
      if (typeof v === 'number') return Number.isFinite(v) ? v : undefined
      if (typeof v === 'string') {
        const n = Number(v)
        return Number.isFinite(n) ? n : undefined
      }
      return undefined
    }
    setFilters({
      name: (values.name ?? '').trim(),
      addressProperty: (values.addressProperty ?? '').trim(),
      minPrice: parseNum((values as unknown as Record<string, unknown>).minPrice),
      maxPrice: parseNum((values as unknown as Record<string, unknown>).maxPrice),
    })
  }, [])

  useEffect(() => {
    const st = location.state as { showLoader?: boolean } | null | undefined
    if (st?.showLoader) {
      navigate(location.pathname, { replace: true })
    }
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    if (!isLoading && entryLoader) setEntryLoader(false)
  }, [isLoading, entryLoader])

  const goToCreate = useCallback(() => navigate('/create_properties', { replace: true }), [navigate])
  const refresh = useCallback(() => navigate(0), [navigate])

  return {
    isLoading,
    list,
    entryLoader,
    onSubmit,
    form,
    goToCreate,
    refresh,
  }
}
