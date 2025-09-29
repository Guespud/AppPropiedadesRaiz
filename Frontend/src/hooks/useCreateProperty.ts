import { useCallback } from 'react'
import { useFetch } from '../api/useFetch'
import { ENDPOINTS } from '../api/endpoints'

export type CreatePropertyInput = {
  idOwner: string
  name: string
  addressProperty: string
  priceProperty: number
  image: File
}

export type CreatePropertyResponse = {
  message: string
  code: string
  data?: {
    property?: {
      id: string
      idOwner: string
      name: string
      addressProperty: string
      priceProperty: number
      image: string
    }
  }
}

export function useCreateProperty() {
  const { execute, isLoading, error, data, response } = useFetch<CreatePropertyResponse, FormData>(
    ENDPOINTS.propertiesCreate,
    {
      method: 'POST',
      auto: false,
    }
  )

  const createProperty = useCallback(
    async (values: CreatePropertyInput) => {
      const fd = new FormData()
      fd.append('IdOwner', values.idOwner)
      fd.append('Name', values.name)
      fd.append('AddressProperty', values.addressProperty)
      fd.append('PriceProperty', String(values.priceProperty))
      fd.append('Image', values.image)

      return await execute({ body: fd })
    },
    [execute]
  )

  return { createProperty, isLoading, error, data, response }
}
