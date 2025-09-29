export type ConfirmModalProps = {
  open: boolean
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'primary'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmModal({
  open,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null

  const isDanger = variant === 'danger'
  const confirmClasses = isDanger
    ? 'text-white bg-red-500 hover:bg-red-600'
    : 'text-white bg-slate-800 hover:bg-slate-700'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 pt-6 pb-2 text-center">
          <h4 className="text-xl text-slate-800 font-semibold mb-2">{title}</h4>
          {description && (
            <p className="text-gray-600">{description}</p>
          )}
        </div>
        <div className="p-6 flex flex-col sm:flex-row gap-3 sm:justify-end border-t bg-gray-50">
          <button
            type="button"
            onClick={onCancel}
            className="inline-block w-full sm:w-auto py-2.5 px-4 text-center font-semibold text-slate-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-block w-full sm:w-auto py-2.5 px-4 text-center font-semibold rounded-lg disabled:opacity-50 ${confirmClasses}`}
          >
            {loading ? 'Procesando…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
