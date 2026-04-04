import { createFileRoute } from '@tanstack/react-router'
import AppShell from '@/components/layout/AppShell'
import { devAutoLogin } from '@/services/authService'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    await devAutoLogin()
  },
  component: AppShell,
})
