import {
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  LayoutDashboard,
  Library,
  Megaphone,
  MonitorPlay,
  Music2,
  Settings,
  Sparkles,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";

const links = [
  { to: "/", labelKey: "navigation.dashboard", icon: LayoutDashboard },
  { to: "/songs", labelKey: "navigation.songs", icon: Library },
  { to: "/services", labelKey: "navigation.services", icon: CalendarDays },
  { to: "/projection", labelKey: "navigation.projection", icon: MonitorPlay },
  { to: "/announcements", labelKey: "navigation.announcements", icon: Megaphone },
];

export function Layout() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-[#20201d] md:grid md:grid-cols-[76px_1fr] lg:grid-cols-[236px_1fr]">
      <aside className="fixed inset-x-0 bottom-0 z-10 flex h-16 border-t border-[#34352f] bg-[#171815] p-2 text-[#cfcec8] md:inset-y-0 md:left-0 md:h-auto md:w-[76px] md:flex-col md:border-r md:border-t-0 md:border-[#292a25] md:px-3 md:py-7 lg:w-[236px] lg:px-[18px]">
        <div className="hidden items-center gap-3 px-2 pb-8 font-heading text-base font-bold tracking-tight text-white md:flex">
          <div className="grid size-8 -rotate-3 place-items-center rounded-lg bg-accent text-[#171815]"><Music2 size={20} /></div>
          <span className="hidden lg:inline">WorshipForge</span>
        </div>

        <nav className="flex w-full flex-row justify-around gap-1 md:flex-col" aria-label="Navegación principal">
          <p className="mb-2 hidden px-2 text-[10px] font-bold tracking-[1.2px] text-[#6e6f68] lg:block">ESPACIO DE TRABAJO</p>
          {links.map(({ to, labelKey, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex min-h-11 w-[52px] items-center justify-center gap-3 rounded-lg text-sm font-medium transition md:w-auto lg:justify-start lg:px-3 ${
                  isActive
                    ? "bg-[#2b2c27] text-white shadow-[inset_0_-3px_#daff5b] md:shadow-[inset_3px_0_#daff5b]"
                    : "text-[#9d9e97] hover:bg-[#22231f] hover:text-white"
                }`
              }
            >
              <Icon className="shrink-0 group-[.active]:text-accent" size={18} />
              <span className="hidden lg:inline">{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden flex-col gap-2 md:flex">
          <div className="mb-1 flex items-center justify-center gap-2 rounded-xl border border-[#373830] bg-[#20211d] p-3 text-accent lg:justify-start">
            <Sparkles size={18} />
            <div className="hidden flex-col lg:flex">
              <strong className="text-xs text-[#f2f2ec]">Fase 1</strong>
              <span className="text-[11px] text-[#7f8079]">Planeación y letras</span>
            </div>
          </div>
          <NavLink to="/settings" className="flex min-h-11 items-center justify-center gap-3 rounded-lg text-sm font-medium text-[#9d9e97] transition hover:bg-[#22231f] hover:text-white lg:justify-start lg:px-3">
            <Settings size={18} />
            <span className="hidden lg:inline">{t("navigation.settings")}</span>
          </NavLink>
          <button className="mt-1 flex w-full items-center gap-2 border-0 border-t border-[#2b2c27] bg-transparent px-2 pt-3 text-left text-[#aaa] lg:flex" type="button">
            <CircleUserRound size={32} />
            <span className="hidden flex-1 flex-col lg:flex">
              <strong className="text-xs text-[#e2e2dd]">Mi iglesia</strong>
              <small className="text-[10px] text-[#74756f]">Espacio local</small>
            </span>
            <ChevronDown className="hidden lg:block" size={16} />
          </button>
        </div>
      </aside>

      <main className="pb-16 md:col-start-2 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
