import { createBrowserRouter, Navigate } from 'react-router'
import { ROUTES } from '@/constants/routes'

import ProtectedRoute from './ProtectedRoute'
import PublicRoute from './PublicRoute'
import AuthLayout from '@/layouts/AuthLayout'
import MainLayout from '@/layouts/MainLayout'
import ChatLayout from '@/layouts/ChatLayout'

import LoginPage from '@/pages/auth/LoginPage'
import SignupPage from '@/pages/auth/SignupPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ChatPage from '@/pages/chat/ChatPage'
import NotFoundPage from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: ROUTES.HOME, element: <Navigate to={ROUTES.DASHBOARD} replace /> },

  // Guest-only pages
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.SIGNUP, element: <SignupPage /> },
        ],
      },
    ],
  },

  // Logged-in pages
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
        ],
      },
      {
        element: <ChatLayout />,
        children: [
          { path: ROUTES.CHAT, element: <ChatPage /> },
          { path: ROUTES.CONVERSATION, element: <ChatPage /> },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])
