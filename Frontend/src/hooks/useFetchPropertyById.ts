import { useMemo } from 'react'
import { useFetch } from '../api/useFetch'
import { ENDPOINTS } from '../api/endpoints'

export type PropertyDetail = {
  id: string
  idOwner: string
  name: string
  addressProperty: string
  priceProperty: number
  image: string
}

export type PropertyDetailResponse = {
  message: string
  code: string
  data?: { property?: PropertyDetail }
}

export function useFetchPropertyById(id?: string) {
  const url = useMemo(() => (id ? ENDPOINTS.propertyById(id) : ''), [id])
  const { data, error, isLoading, execute, response } = useFetch<PropertyDetailResponse>(url, { auto: Boolean(id) })

  return { data, error, isLoading, refetch: execute, response }
}
