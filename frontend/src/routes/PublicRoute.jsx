import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
import FullPageLoader from '@/components/common/FullPageLoader'

// For login/signup: users who are already logged in are sent away.
// This also handles the redirect right after a successful login/signup: they go
// back to the page they originally wanted (saved by ProtectedRoute), or the dashboard.
const PublicRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageLoader />

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || ROUTES.DASHBOARD
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}

export default PublicRoute
