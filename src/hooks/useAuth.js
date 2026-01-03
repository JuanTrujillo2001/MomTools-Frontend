import { useEffect, useState } from 'react'
import { login as loginRequest, me as meRequest } from '../api/auth'
import { clearToken, getToken, setToken } from '../api/client'

export function useAuth() {
  const [token, setTokenState] = useState(getToken())
  const [currentUser, setCurrentUser] = useState(null)
  const [loadingUser, setLoadingUser] = useState(false)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!token) {
      setCurrentUser(null)
      return
    }

    setLoadingUser(true)
    setAuthError('')

    meRequest()
      .then((u) => setCurrentUser(u))
      .catch((e) => {
        clearToken()
        setTokenState(null)
        setCurrentUser(null)
        setAuthError(e.message)
      })
      .finally(() => setLoadingUser(false))
  }, [token])

  async function login(email, password) {
    setAuthError('')
    const result = await loginRequest(email, password)
    setToken(result.token)
    setTokenState(result.token)
    setCurrentUser(result.user)
    return result
  }

  function logout() {
    clearToken()
    setTokenState(null)
    setCurrentUser(null)
  }

  return { token, currentUser, loadingUser, authError, login, logout }
}
