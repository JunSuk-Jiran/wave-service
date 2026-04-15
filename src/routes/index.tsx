import { createFileRoute, isRedirect, redirect } from '@tanstack/react-router'
import { TOKEN_KEY, parseToken, getScopeRedirectPath } from '@/services/authService'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      throw redirect({ to: '/login' })
    }

    try {
      const user = parseToken(token)
      throw redirect({ to: getScopeRedirectPath(user.scopes) })
    } catch (e) {
      if (isRedirect(e)) throw e
      localStorage.removeItem(TOKEN_KEY)
      throw redirect({ to: '/login' })
    }
  },
})
