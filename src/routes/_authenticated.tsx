import { createFileRoute, redirect } from '@tanstack/react-router'
import { TOKEN_KEY, parseToken } from '@/services/authService'
import AppShell from '@/components/layout/AppShell'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      throw redirect({ to: '/login' })
    }

    try {
      parseToken(token)
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      throw redirect({ to: '/login' })
    }
  },
  component: AppShell,
})
