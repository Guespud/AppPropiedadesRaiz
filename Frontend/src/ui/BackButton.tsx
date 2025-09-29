import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants/routes'

export default function BackButton({ className = '', onClick }: { className?: string; onClick?: () => void }) {
  const navigate = useNavigate()
  const handleClick = () => {
    if (onClick) onClick()
    if (typeof window !== 'undefined' && window.history && window.history.length > 1) {
      navigate(-1)
    } else {
      navigate(ROUTES.properties)
    }
  }
  return (
<button
  type="button"
  aria-label="Volver"
  onClick={handleClick}
  className={`inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 px-2 py-1 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300 ${className}`}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
  <span className="text-sm font-medium">Volver</span>
</button>

  )
}
