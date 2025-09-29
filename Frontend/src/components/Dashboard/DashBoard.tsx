import { useMemo, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { DASHBOARD_MENU } from "../../constants/DashboardMenu";

export default function Dashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const contentMarginClass = useMemo(
    () => (isCollapsed ? "sm:ml-16" : "sm:ml-60"),
    [isCollapsed]
  );

  const desktopWidthClass = isCollapsed
    ? "sm:w-14 sm:hover:w-60"
    : "sm:w-60";

  return (
    <>
      <button
        type="button"
        aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setMobileOpen((v) => !v)}
        className="inline-flex items-center p-2 mt-2 ms-3 text-sm text-slate-300 rounded-lg sm:hidden hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-700"
      >
        <svg
          className="w-6 h-6"
          aria-hidden="true"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            clipRule="evenodd"
            fillRule="evenodd"
            d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
          ></path>
        </svg>
      </button>

      <aside
        id="dashboard-sidebar"
        className={`fixed top-0 left-0 z-40 h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-slate-200 transition-all duration-300 ease-in-out overflow-hidden shadow-xl
          ${desktopWidthClass}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} sm:translate-x-0`}
        aria-label="Sidebar"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 text-xl font-bold tracking-wide text-white border-b border-slate-700">
            Dashboard
          </div>

          <div className="hidden sm:flex items-center justify-end p-2">
            <button
              type="button"
              onClick={() => setIsCollapsed((v) => !v)}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-700 hover:text-white transition"
              aria-label={isCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className={`h-5 w-5 transition-transform ${
                  isCollapsed ? "rotate-180" : "rotate-0"
                }`}
              >
                <path
                  fillRule="evenodd"
                  d="M15.78 5.22a.75.75 0 010 1.06L10.06 12l5.72 5.72a.75.75 0 11-1.06 1.06l-6.25-6.25a.75.75 0 010-1.06l6.25-6.25a.75.75 0 011.06 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          <nav className="flex-1 px-2 py-4 ">
            <ul className="space-y-1">
              {DASHBOARD_MENU.map(({ name, svg, url }) => (
                <li key={name}>
                  <NavLink
                    to={url}
                    className={({ isActive }) =>
                      `flex items-center px-3 py-2 rounded-md transition-all ${
                        isActive
                          ? "bg-slate-700 text-[#37FF8B] border-l-4 border-[#37FF8B]"
                          : "text-slate-300 hover:bg-slate-700 hover:text-white"
                      }`
                    }
                  >
                    <span className="inline-flex w-6 shrink-0 justify-center">
                      {svg}
                    </span>
                    <span className="ms-3 whitespace-nowrap">{name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="p-3 text-xs text-slate-400 border-t border-slate-700">
          {!isCollapsed && "By Alejandro Guespud"}
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          role="button"
          aria-label="Cerrar menú"
          tabIndex={0}
          onClick={() => setMobileOpen(false)}
          className="sm:hidden fixed inset-0 z-30 bg-black/40"
        />
      )}


      <div className={`p-6 bg-gray-50 min-h-screen transition-all ${contentMarginClass}`}>
        <Outlet />
      </div>
    </>
  );
}
