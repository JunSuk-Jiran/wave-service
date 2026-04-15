import { createFileRoute, isRedirect, redirect } from '@tanstack/react-router'
import { TOKEN_KEY, parseToken, getScopeRedirectPath } from '@/services/authService'
import LoginPage from '@/components/login/LoginPage'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      try {
        const user = parseToken(token)
        throw redirect({ to: getScopeRedirectPath(user.scopes) })
      } catch (e) {
        if (isRedirect(e)) throw e
        localStorage.removeItem(TOKEN_KEY)
      }
    }
  },
  component: LoginPage,
})
