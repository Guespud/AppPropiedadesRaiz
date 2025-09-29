import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setPage } from '../../store/properties/propertiesSlice'

export default function Paginator() {
  const dispatch = useAppDispatch()
  const { currentPage, totalPages } = useAppSelector((s) => s.properties)

  if (!totalPages || totalPages < 2) return null

  const pages: number[] = []
  const maxButtons = Math.min(totalPages, 10)

  let start = Math.max(1, currentPage - 2)
  let end = Math.min(totalPages, start + 4)
  start = Math.max(1, end - 4)

  if (end - start + 1 < Math.min(5, totalPages)) {
    end = Math.min(totalPages, start + 4)
  }

  for (let i = start; i <= end && pages.length < maxButtons; i++) pages.push(i)

  return (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      <button
        className="px-3 py-2 text-sm rounded-full border border-zinc-300 bg-white text-zinc-600 disabled:opacity-40"
        onClick={() => dispatch(setPage(currentPage - 1))}
        disabled={currentPage <= 1}
      >
        Prev
      </button>

      <div
        className="flex items-center justify-center [&_svg]:size-full [&:nth-child(1)]:[&_figure]:order-3 [&:nth-child(2)]:[&_figure]:order-2 [&:nth-child(3)]:[&_figure]:order-4 [&:nth-child(4)]:[&_figure]:order-1 [&:nth-child(5)]:[&_figure]:order-5 [&_figure]:[box-shadow:#0000001f_0_1px_3px,#0000003d_0_0_1px] [&_figure]:[transition:all_.25s_ease] hover:[&_figure]:z-[50] hover:[&_figure]:size-16 [&:hover_figure:not(:hover)]:size-[38px]"
      >
        {pages.map((p) => (
          <figure
            key={p}
            onClick={() => dispatch(setPage(p))}
            className={
              'flex items-center justify-center text-xl md:text-2xl font-extrabold leading-none p-3 md:p-4 bg-white relative rounded-full object-cover border border-solid border-zinc-300 cursor-pointer ' +
              '[&:where(:nth-child(4),_:nth-child(5))]:size-8 [&:where(:nth-child(4),_:nth-child(5))]:z-[3] ' +
              '[&:where(:nth-child(2),_:nth-child(3))]:size-11 [&:where(:nth-child(2),_:nth-child(3))]:z-[4] ' +
              '[&:nth-child(1)]:size-16 [&:nth-child(1)]:z-[6] [&:where(:not(:nth-child(4)))]:-ml-2 ' +
              (p === currentPage ? 'text-slate-900 ring-2 ring-slate-600' : 'text-zinc-400')
            }
          >
            {p}
          </figure>
        ))}
      </div>

      <button
        className="px-3 py-2 text-sm rounded-full border border-zinc-300 bg-white text-zinc-600 disabled:opacity-40"
        onClick={() => dispatch(setPage(currentPage + 1))}
        disabled={currentPage >= totalPages}
      >
        Next
      </button>
    </div>
  )
}
