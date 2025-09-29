import { useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../ui/BackButton'
import ConfirmModal from '../ui/ConfirmModal'
import { usePropertyDetail } from '../hooks/pages/usePropertyDetail'
import { Loader } from '../ui/Loader'

export default function PropertyDetail() {
  const navigate = useNavigate()
  const location = useLocation()
  const arrivalState = (location.state as { showLoader?: boolean } | null | undefined)
  const { id, property, isLoading, isDeleting, toast, showDelete, openDelete, closeDelete, confirmDelete, refetch } = usePropertyDetail()

  useEffect(() => {
    const st = location.state as { showLoader?: boolean } | null | undefined
    if (st?.showLoader) {
      navigate(location.pathname, { replace: true })
    }
  }, [location.pathname, location.state, navigate])

  const showEntryLoader = useMemo(() => Boolean(arrivalState?.showLoader) && isLoading, [arrivalState?.showLoader, isLoading])

  const showEmptyState = useMemo(() => !isLoading && !property, [isLoading, property])

  return (
    <div className="mx-auto max-w-6xl p-4">
      {toast.visible && (
        <div className={`fixed right-6 top-20 z-50 px-4 py-3 rounded-lg shadow ${toast.type === 'success' ? 'bg-green-50 border-green-300 text-green-800' : 'bg-red-50 border-red-300 text-red-800'}`}>
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      <div className="mb-2">
        <BackButton className="w-40 sm:w-48" />
      </div>

      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Detalle de Propiedad</h1>
        {property && (
          <div className="hidden sm:flex gap-2">
            <button
              className="px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-md hover:bg-slate-700 disabled:opacity-50"
              onClick={() => id && navigate(`/properties/${id}/edit`)}
              disabled={isDeleting}
            >
              Actualizar
            </button>
            <button
              className="px-4 py-2 rounded-lg bg-red-500 text-white font-semibold shadow-md hover:bg-red-600 disabled:opacity-50"
              onClick={openDelete}
              disabled={isDeleting}
            >
              Eliminar
            </button>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
          <div className="w-full h-80 bg-gray-200" />
          <div className="p-6 space-y-3">
            <div className="h-6 w-2/3 bg-gray-200 rounded" />
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
            <div className="h-4 w-1/3 bg-gray-200 rounded" />
            <div className="h-8 w-40 bg-gray-200 rounded" />
          </div>
        </div>
      )}

      {showEmptyState && (
        <div className="bg-white rounded-2xl shadow-md p-6 text-center text-slate-700">
          <p className="mb-3 font-medium">No se encontró la propiedad o hubo un problema al cargar.</p>
          <div className="flex gap-2 justify-center">
            <button
              className="px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-md hover:bg-slate-700"
              onClick={() => refetch?.()}
            >
              Reintentar
            </button>
            <BackButton />
          </div>
        </div>
      )}

      {property && !isLoading && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {property.image ? (
            <img src={ import.meta.env?.VITE_API_IMAGE +  property.image} alt={property.name} className="w-full h-80 object-cover" />
          ) : (
            <div className="w-full h-80 bg-gray-200" />
          )}

          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{property.name} - {property.idOwner}</h2>
                <span className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7Zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5Z" fill="currentColor"/></svg>
                  {property.addressProperty}
                </span>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-gray-500">Precio</p>
                <p className="text-2xl font-extrabold text-slate-800">
                  {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(property.priceProperty)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex sm:hidden gap-2">
              <button
                className="flex-1 px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-md hover:bg-slate-700 disabled:opacity-50"
                onClick={() => id && navigate(`/properties/${id}/edit`)}
                disabled={isDeleting}
              >
                Actualizar
              </button>
              <button
                className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white font-semibold shadow-md hover:bg-red-600 disabled:opacity-50"
                onClick={openDelete}
                disabled={isDeleting}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {showDelete && (
        <ConfirmModal
          open={showDelete}
          title="¿Eliminar esta propiedad?"
          description="Esta acción no se puede deshacer."
          variant="danger"
          confirmText="Confirmar"
          cancelText="Cancelar"
          loading={isDeleting}
          onCancel={closeDelete}
          onConfirm={confirmDelete}
        />
      )}

      {showEntryLoader && (
        <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-sm flex items-center justify-center">
          <Loader />
        </div>
      )}
    </div>
  )
}
