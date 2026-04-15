import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetAtom } from 'jotai'
import { Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { authUserAtom } from '@/atoms/auth'
import { selectedServerAtom } from '@/atoms/server'
import { SERVERS, serversByKey } from '@/constants/servers'
import { login, getScopeRedirectPath } from '@/services/authService'
import { useAtom } from 'jotai'
import { useNavigate } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import ServerLabel from '@/components/shared/ServerLabel'

const LoginPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAuthUser = useSetAtom(authUserAtom)
  const [selectedServer, setSelectedServer] = useAtom(selectedServerAtom)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleServerChange = (key: string) => {
    const server = serversByKey.get(key)
    if (server) setSelectedServer(server)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const user = await login(username, password)
      setAuthUser(user)

      navigate({ to: getScopeRedirectPath(user.scopes) })
    } catch (err) {
      if (err instanceof AxiosError) {
        const status = err.response?.status
        if (status === 401) {
          setError(t('login-error-ip'))
        } else if (status === 403) {
          const data = err.response?.data
          const exceptionName =
            typeof data === 'object' && data !== null && 'exception' in data
              ? (data as { exception?: string }).exception
              : ''

          if (exceptionName === 'DeveloperNoServiceScope') {
            setError(t('login-error-no-scope'))
          } else {
            setError(t('login-error-credentials'))
          }
        } else {
          setError(t('login-error-credentials'))
        }
      } else {
        setError(t('login-error-credentials'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50/60 px-4">
      <div className="w-full max-w-[400px]">
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-[22px] font-bold tracking-tight text-slate-800">OfficeChat</h1>
          <p className="mt-1 text-[13px] text-slate-400">{t('app-title')}</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Server selector */}
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-slate-500">
                {t('server', '서버')}
              </label>
              <Select value={selectedServer.key} onValueChange={handleServerChange}>
                <SelectTrigger className="h-10 w-full text-sm">
                  <SelectValue>
                    <ServerLabel server={selectedServer} />
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SERVERS.map((server) => (
                    <SelectItem key={server.key} value={server.key}>
                      <ServerLabel server={server} />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Username */}
            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-[12px] font-medium text-slate-500"
              >
                {t('login-username')}
              </label>
              <Input
                id="login-username"
                type="text"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('login-username-placeholder')}
                className="h-10"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[12px] font-medium text-slate-500"
              >
                {t('login-password')}
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login-password-placeholder')}
                className="h-10"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-600">{error}</p>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading || !username || !password}
              className="h-10 w-full"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t('login-submit')}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-[11px] text-slate-300">OfficeChat Support Admin</p>
      </div>
    </div>
  )
}

export default LoginPage
