import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import LanguageSwitcher from './LanguageSwitcher'

function SidebarLink({ to, label, onNavigate }: { to: string; label: string; onNavigate: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-rose-50 text-rose-700'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`
      }
    >
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { t } = useTranslation()
  // Mobile only: whether the slide-in menu is open.
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const NAV = [
    { to: '/candidates', label: t('nav.candidates') },
    { to: '/suggestions', label: t('nav.suggestions') },
    { to: '/match-run', label: t('nav.match_run') },
  ]

  const ADMIN_NAV = [
    { to: '/admin/matchmakers', label: t('nav.matchmakers') },
  ]

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">

      {/* Dark backdrop behind the mobile menu; tap to close */}
      {menuOpen && (
        <div className="fixed inset-0 z-20 bg-black/30 md:hidden" onClick={closeMenu} />
      )}

      {/* Sidebar: always visible from md up, slide-in menu on small screens.
          start-0 / border-e are logical, so they flip correctly in RTL. */}
      <aside
        className={`w-56 shrink-0 bg-white border-e border-slate-100 flex flex-col
          fixed inset-y-0 start-0 z-30 transition-transform md:static md:translate-x-0 md:rtl:translate-x-0
          ${menuOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'}`}
      >

        {/* Brand */}
        <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-rose-500 rounded-lg flex items-center justify-center shrink-0 shadow-sm shadow-rose-200">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-none">{t('nav.brand')}</p>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-none">{t('nav.matchmaking_system')}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map((link) => (
            <SidebarLink key={link.to} {...link} onNavigate={closeMenu} />
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="pt-4 pb-1 px-3">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  {t('nav.admin_section')}
                </p>
              </div>
              {ADMIN_NAV.map((link) => (
                <SidebarLink key={link.to} {...link} onNavigate={closeMenu} />
              ))}
            </>
          )}
        </nav>

        {/* User footer */}
        <div className="px-4 py-3 border-t border-slate-100">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-rose-600">
                {user?.display_name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-800 truncate">{user?.display_name}</p>
          </div>
          <div className="flex items-center justify-between ltr:pl-8 rtl:pr-8">
            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <button
                onClick={logout}
                className="text-xs text-slate-400 hover:text-slate-700 transition-colors"
              >
                {t('nav.sign_out')}
              </button>
            </div>
          </div>
        </div>

      </aside>

      {/* Page content (with a top bar holding the menu button on small screens) */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-100">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.menu')}
            className="text-xl leading-none text-slate-600"
          >
            ☰
          </button>
          <span className="text-sm font-bold text-slate-900">{t('nav.brand')}</span>
        </div>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  )
}
