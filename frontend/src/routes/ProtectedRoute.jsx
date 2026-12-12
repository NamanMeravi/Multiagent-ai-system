import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
import FullPageLoader from '@/components/common/FullPageLoader'

// Only logged-in users get through; everyone else goes to /login.
// The page they wanted is remembered so login can send them back to it.
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageLoader />

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />
  }

  return <Outlet />
}

export default ProtectedRoute
