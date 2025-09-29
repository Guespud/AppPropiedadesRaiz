import { useCallback } from 'react'
import { useFetch } from '../api/useFetch'
import { ENDPOINTS } from '../api/endpoints'

export type UpdatePropertyInput = {
  idOwner: string
  name: string
  addressProperty: string
  priceProperty: number
  image?: File | null
}

export type UpdatePropertyResponse = {
  message: string
  code: string
}

export function useUpdateProperty(id?: string) {
  const { execute, isLoading, error, data, response } = useFetch<UpdatePropertyResponse, FormData>(
    id ? ENDPOINTS.propertyUpdate(id) : '',
    { method: 'PATCH', auto: false }
  )

  const update = useCallback(async (values: UpdatePropertyInput) => {
    if (!id) throw new Error('Id requerido')
    const fd = new FormData()
    fd.append('IdOwner', values.idOwner)
    fd.append('Name', values.name)
    fd.append('AddressProperty', values.addressProperty)
    fd.append('PriceProperty', String(values.priceProperty))
    if (values.image) {
      fd.append('Image', values.image)
    }
    return await execute({ body: fd })
  }, [execute, id])

  return { update, isLoading, error, data, response }
}
