import { NavLink, Outlet } from 'react-router-dom'

const linkBaseStyle = {
  display: 'block',
  padding: '10px 12px',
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
        background: isActive ? '#e2e8f0' : 'transparent',
        color: isActive ? '#0f172a' : '#334155',
        fontWeight: isActive ? 700 : 500,
      })}
      end
    >
      {children}
    </NavLink>
  )
}

export default function CatalogosLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <aside
        style={{
          width: 260,
          padding: 16,
          borderRight: '1px solid #e2e8f0',
          background: '#ffffff',
        }}
      >
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>Módulo</div>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>Catálogos</div>

        <nav style={{ display: 'grid', gap: 6 }}>
          <SidebarLink to="/catalogos/catalogos">Catálogos</SidebarLink>
          <SidebarLink to="/catalogos/proveedores">Proveedores</SidebarLink>
          <SidebarLink to="/catalogos/busqueda">Búsqueda de código</SidebarLink>
          <SidebarLink to="/catalogos/reporte">Reporte de pedidos</SidebarLink>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: 16 }}>
        <Outlet />
      </main>
    </div>
  )
}
