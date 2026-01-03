import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CatalogsPage from './pages/CatalogsPage'
import { useAuth } from './hooks/useAuth'

function App() {
  const { token, currentUser, loadingUser, authError, login, logout } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState('dashboard')

  async function onLogin(email, password) {
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return <LoginPage onLogin={onLogin} error={error || authError} loading={loading} />
  }

  if (page === 'catalogs') {
    return (
      <CatalogsPage
        currentUser={currentUser}
        loadingUser={loadingUser}
        error={error || authError}
        onLogout={() => {
          setPage('dashboard')
          logout()
        }}
        onBack={() => setPage('dashboard')}
      />
    )
  }

  return (
    <DashboardPage
      currentUser={currentUser}
      loadingUser={loadingUser}
      error={error || authError}
      onLogout={logout}
      onNavigate={setPage}
    />
  )
}

export default App
