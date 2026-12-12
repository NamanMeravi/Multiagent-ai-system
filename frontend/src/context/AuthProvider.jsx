import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { authService } from '@/services/auth.service'
import { setUnauthorizedHandler } from '@/utils/axios'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  // True until we know whether the user already has a valid session (cookie)
  const [isLoading, setIsLoading] = useState(true)

  // Ask the backend who is logged in. The session cookie is httpOnly, so
  // JavaScript can't read it — calling /auth/me is the only way to know.
  // Exposed so pages can re-sync the user (e.g. after a profile update).
  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getMe()
      setUser(data.user)
    } catch {
      setUser(null)
    }
  }, [])

  // On app start, check for an existing session. State is only updated in the
  // promise callbacks, and ignored if the component unmounted meanwhile.
  useEffect(() => {
    let isActive = true

    authService
      .getMe()
      .then((data) => isActive && setUser(data.user))
      .catch(() => isActive && setUser(null))
      .finally(() => isActive && setIsLoading(false))

    return () => {
      isActive = false
    }
  }, [])

  // If any API call returns 401 (session expired or deleted in Redis), drop the
  // user. Protected routes then redirect to /login automatically.
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null))
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials)
    setUser(data.user)
    return data
  }, [])

  const signup = useCallback(async (details) => {
    const data = await authService.signup(details)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      // Clear locally even if the request failed
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      signup,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, signup, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
