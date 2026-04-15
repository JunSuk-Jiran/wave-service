import axios from 'axios'
import { DEFAULT_SERVER_KEY, SERVER_STORAGE_KEY, serversByKey } from '@/constants/servers'
import { TOKEN_KEY } from '@/services/authService'

/** localStorage에서 현재 선택된 서버 URL을 읽는다 (React 외부에서 사용) */
const getSelectedServerUrl = (): string => {
  const savedKey = localStorage.getItem(SERVER_STORAGE_KEY)
  const server = savedKey ? serversByKey.get(savedKey) : undefined
  return server?.url ?? serversByKey.get(DEFAULT_SERVER_KEY)!.url
}

const apiClient = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 요청 인터셉터 — 매 요청마다 현재 선택된 서버 URL을 baseURL로 설정
apiClient.interceptors.request.use(
  (config) => {
    config.baseURL = getSelectedServerUrl()

    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default apiClient
