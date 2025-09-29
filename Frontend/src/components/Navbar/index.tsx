import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full bg-slate-800 backdrop-blur border-b border-slate-800 text-slate-200">
      <div className=" px-4 h-16 flex items-center justify-between">
        <Link
          to={ROUTES.home}
          className="text-xl font-semibold text-white tracking-tight"
        >
          <button
            className="
    group relative m-0 p-0 bg-transparent border-0 cursor-pointer
    uppercase tracking-[3px] text-transparent [font-family:Arial]
    [--border-right:6px] [--text-stroke-color:rgba(255,255,255,0.6)]
    [--animation-color:#37FF8B] [--fs-size:2em]
    text-[var(--fs-size)]
    [-webkit-text-stroke:1px_var(--text-stroke-color)]
  "
          >
            <span className="actual-text">&nbsp;Dashboard&nbsp;</span>

            <span
              aria-hidden="true"
              className="
      hover-text absolute inset-0 box-border w-0 overflow-hidden
      text-[var(--animation-color)]
      [-webkit-text-stroke:1px_var(--animation-color)]
      [border-right:var(--border-right)_solid_var(--animation-color)]
      transition-all duration-500
      group-hover:w-full
      [filter:drop-shadow(0_0_23px_var(--animation-color))]
    "
            >
              &nbsp;Dashboard&nbsp;
            </span>
          </button>
        </Link>
        <div className="flex items-center gap-6 text-sm"></div>
      </div>
    </nav>
  );
}
