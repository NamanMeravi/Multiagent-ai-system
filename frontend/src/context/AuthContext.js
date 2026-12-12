import { createContext } from 'react'

// Holds { user, isAuthenticated, isLoading, login, signup, logout, refreshUser }.
// Provided by <AuthProvider>, read with the useAuth() hook.
export const AuthContext = createContext(null)
