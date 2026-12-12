import { Outlet } from 'react-router'
import Navbar from '@/components/common/Navbar'

// Layout for logged-in pages: navbar + page content
const MainLayout = () => (
  <div className="min-h-screen">
    <Navbar />
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Outlet />
    </main>
  </div>
)

export default MainLayout
