import { useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../hooks/useAuth'
import { Brand, Preferences } from './Brand'

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const { t } = usePreferences()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const links = [
    [
      '/dashboard',
      t('Tableau de bord', 'Dashboard'),
      'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    ],
    [
      '/assets',
      t('Actifs', 'Assets'),
      'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10',
    ],
    ['/analysis', t('Analyses', 'Analyses'), 'M3 21h18M5 17v-6m7 6V3m7 14V8'],
    [
      '/profile',
      t('Mon profil', 'My profile'),
      'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
    ],
  ]
  return (
    <div
      className="workspace"
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          menuButton.current?.focus()
        }
      }}
    >
      <a className="skip" href="#content">
        {t('Aller au contenu', 'Skip to content')}
      </a>
      <aside className="sidebar">
        <div className="bar">
          <Brand />
          <button
            className="menu"
            ref={menuButton}
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            Menu
          </button>
        </div>
        <nav
          id="navigation"
          aria-label={t('Navigation principale', 'Main navigation')}
          className={open ? 'open' : ''}
        >
          {links.map(([to, label, icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => {
                setOpen(false)
                if (pathname === to) document.getElementById('content')?.focus()
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d={icon} />
              </svg>
              {label}
            </NavLink>
          ))}
          <h2 className="kicker">{t('Indisponible', 'Unavailable')}</h2>
          {[
            t('Risques', 'Risks'),
            t('Actions', 'Actions'),
            t('Formation', 'Training'),
            t('Paramètres', 'Settings'),
          ].map((label) => (
            <span key={label}>{label}</span>
          ))}
          <button onClick={logout}>{t('Se déconnecter', 'Sign out')}</button>
        </nav>
      </aside>
      <div className="workspace-body">
        <header className="bar top">
          <Preferences />
          <Link to="/profile" onClick={() => setOpen(false)}>
            <b className="avatar">
              {user?.first_name[0]}
              {user?.last_name[0]}
            </b>
            <span>
              {user?.first_name} {user?.last_name}
            </span>
          </Link>
        </header>
        <main
          key={pathname}
          className={pathname === '/dashboard' ? 'dashboard' : undefined}
          id="content"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
