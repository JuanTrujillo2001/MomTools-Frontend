import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import AppLayout from './layouts/AppLayout'
import CatalogsManagePage from './pages/CatalogsManagePage'
import SuppliersPage from './pages/SuppliersPage'
import SearchPage from './pages/SearchPage'
import CartPage from './pages/CartPage'
import { useAuth } from './hooks/useAuth'

function App() {
  const { token, currentUser, loadingUser, authError, login, logout } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onLogin(email, password) {
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const mergedError = error || authError

  if (!token) {
    return <LoginPage onLogin={onLogin} error={mergedError} loading={loading} />
  }

  return (
    <Routes>
      <Route
        element={
          <AppLayout
            currentUser={currentUser}
            loadingUser={loadingUser}
            error={mergedError}
            onLogout={() => {
              logout()
              navigate('/', { replace: true })
            }}
          />
        }
      >
        <Route path="/" element={<HomePage />} />

        <Route path="/catalogos" element={<CatalogsManagePage error={mergedError} />} />
        <Route path="/catalogos/proveedores" element={<SuppliersPage error={mergedError} />} />
        <Route path="/catalogos/busqueda" element={<SearchPage error={mergedError} />} />
        <Route path="/catalogos/reporte" element={<CartPage error={mergedError} />} />
        <Route path="/catalogos/catalogos" element={<Navigate to="/catalogos" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
