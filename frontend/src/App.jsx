import { RouterProvider } from 'react-router/dom'
import { AuthProvider } from '@/context/AuthProvider'
import { router } from '@/routes'

const App = () => (
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
)

export default App
