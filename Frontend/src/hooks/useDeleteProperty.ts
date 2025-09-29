import { useCallback } from 'react'
import { useFetch } from '../api/useFetch'
import { ENDPOINTS } from '../api/endpoints'

export type DeletePropertyResponse = {
  message: string
  code: string
}

export function useDeleteProperty(id?: string) {
  const { execute, isLoading, error, data, response } = useFetch<DeletePropertyResponse>(
    id ? ENDPOINTS.propertyDelete(id) : '',
    { method: 'DELETE', auto: false }
  )

  const remove = useCallback(async () => {
    if (!id) throw new Error('Id requerido')
    return await execute()
  }, [execute, id])

  return { remove, isLoading, error, data, response }
}
