import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const linkBaseStyle = {
  display: 'block',
  padding: '8px 10px',
  borderRadius: 8,
  textDecoration: 'none',
  fontSize: 13,
}

function SidebarLink({ to, children }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        ...linkBaseStyle,
        background: isActive ? 'var(--surface-2)' : 'transparent',
        color: isActive ? 'var(--text)' : 'var(--muted)',
        fontWeight: isActive ? 700 : 500,
      })}
      end
    >
      {children}
    </NavLink>
  )
}

function ModuleGroup({ title, open, onToggle, children }) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: '10px 10px',
          borderRadius: 8,
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--text)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span>{title}</span>
        <span style={{ color: 'var(--muted-2)', fontWeight: 800 }}>{open ? '−' : '+'}</span>
      </button>

      {open ? <div style={{ display: 'grid', gap: 6, marginTop: 8, paddingLeft: 6 }}>{children}</div> : null}
    </div>
  )
}

export default function AppLayout({ currentUser, loadingUser, error, onLogout }) {
  const location = useLocation()
  const defaultCatalogosOpen = useMemo(() => location.pathname.startsWith('/catalogos'), [location.pathname])
  const [catalogosOpen, setCatalogosOpen] = useState(defaultCatalogosOpen)
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('theme') || ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    if (!theme) {
      document.documentElement.removeAttribute('data-theme')
      return
    }
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem('theme', next)
      } catch {
        // ignore
      }
      return next
    })
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <aside
        style={{
          width: 280,
          padding: 16,
          borderRight: '1px solid var(--border)',
          background: 'var(--sidebar)',
        }}
      >
        <div style={{ fontSize: 12, color: 'var(--muted-2)', marginBottom: 10 }}>MomTools Hub</div>
        <nav style={{ display: 'grid', gap: 12 }}>
          <SidebarLink to="/">Inicio</SidebarLink>

          <ModuleGroup title="Catálogos" open={catalogosOpen} onToggle={() => setCatalogosOpen((v) => !v)}>
            <SidebarLink to="/catalogos">Catálogos</SidebarLink>
            <SidebarLink to="/catalogos/proveedores">Proveedores</SidebarLink>
            <SidebarLink to="/catalogos/busqueda">Búsqueda de código</SidebarLink>
            <SidebarLink to="/catalogos/reporte">Reporte de pedidos</SidebarLink>
          </ModuleGroup>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: 16 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'grid', gap: 4 }}>
            {loadingUser ? <div style={{ fontSize: 12, color: 'var(--muted-2)' }}>Cargando usuario...</div> : null}
            {currentUser ? (
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Sesión: {currentUser.email}</div>
            ) : null}
            {error ? <div style={{ fontSize: 12, color: 'crimson' }}>{error}</div> : null}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              onClick={toggleTheme}
              style={{
                padding: '8px 10px',
                fontSize: 12,
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                cursor: 'pointer',
              }}
            >
              {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            </button>

            {typeof onLogout === 'function' ? (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  padding: '8px 10px',
                  fontSize: 12,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                }}
              >
                Cerrar sesión
              </button>
            ) : null}
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  )
}
