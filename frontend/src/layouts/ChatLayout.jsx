import { Outlet } from 'react-router'
import Navbar from '@/components/common/Navbar'

// Full-height layout for the chat: navbar on top, the page fills the rest of the screen
const ChatLayout = () => (
  <div className="flex h-dvh flex-col">
    <Navbar />
    <main className="min-h-0 flex-1">
      <Outlet />
    </main>
  </div>
)

export default ChatLayout
