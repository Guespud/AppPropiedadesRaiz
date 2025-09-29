import { useState, useCallback } from 'react'

export type ToastState = { visible: boolean; type: 'success' | 'error'; message: string }

export function useToast(initial?: Partial<ToastState>) {
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    type: initial?.type ?? 'success',
    message: initial?.message ?? '',
  })

  const showToast = useCallback((type: 'success' | 'error', message: string, timeout = 2500) => {
    setToast({ visible: true, type, message })
    window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), timeout)
  }, [])

  const hideToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), [])

  return { toast, showToast, hideToast }
}
