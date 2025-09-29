import { useState, useMemo, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFetchPropertyById } from '../../hooks/useFetchPropertyById'
import { useDeleteProperty, type DeletePropertyResponse } from '../../hooks/useDeleteProperty'
import { useToast } from '../useToast'

export function usePropertyDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, isLoading, error, refetch } = useFetchPropertyById(id)
  const { remove, isLoading: isDeleting } = useDeleteProperty(id)

  const property = useMemo(() => (data?.data?.property) ?? undefined, [data])

  const { toast, showToast } = useToast()
  const [showDelete, setShowDelete] = useState(false)

  const openDelete = useCallback(() => setShowDelete(true), [])
  const closeDelete = useCallback(() => setShowDelete(false), [])

  const confirmDelete = useCallback(async () => {
    const extractErr = (err: unknown): string => {
      if (err instanceof Error) return err.message
      const e = err as { message?: string; details?: { message?: string; error?: { msg?: string } } }
      return e?.message ?? e?.details?.message ?? e?.details?.error?.msg ?? 'No se pudo eliminar la propiedad'
    }
    try {
      const res = await remove()
      const msg = (res as DeletePropertyResponse | undefined)?.message ?? 'Propiedades obtenidas correctamente'
      showToast('success', msg)
      setShowDelete(false)
      navigate('/properties', { replace: true, state: { showLoader: true, refresh: Date.now() } })
    } catch (e) {
      showToast('error', extractErr(e))
    }
  }, [navigate, remove, showToast])

  return {
    id,
    property,
    isLoading,
    error,
    isDeleting,
    toast,
    showDelete,
    openDelete,
    closeDelete,
    confirmDelete,
    refetch,
  }
}
