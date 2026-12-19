import axios from 'axios'
import { useAuthStore } from '@/stores/auth.js'

const baseURL = import.meta.env.VITE_SUPABASE_DATA_API_URL ?? ''
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
const cloud = /^https:\/\/[a-z0-9-]+\.supabase\.co\/rest\/v1\/?$/i.test(baseURL)
const http = axios.create({ baseURL, timeout: 8000 })

function checkRequest(config, auth) {
    if (config.signal?.aborted || auth.pending || auth.revision !== config.sessionRevision) {
        throw new axios.CanceledError('已取消舊的請求。')
    }
}

http.interceptors.request.use(async config => {
    if (!cloud || !key.startsWith('sb_publishable_')) {
        throw new Error('請檢查 Supabase Cloud URL 與公開金鑰。')
    }
    const auth = useAuthStore()
    checkRequest(config, auth)
    const token = await auth.getAccessToken()
    checkRequest(config, auth)
    config.headers.set('apikey', key)
    config.headers.set('Authorization', `Bearer ${token}`)
    return config
})

http.interceptors.response.use(response => response, async error => {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error

    const config = error.config
    const status = error.response?.status
    const code = error.response?.data?.code
    if (status === 401 && config && !config.retried && ['get', 'head'].includes(config.method)) {
        const auth = useAuthStore()
        checkRequest(config, auth)
        const rejectedToken = config.headers.get('Authorization')?.slice(7)
        config.retried = true
        await auth.getAccessToken(rejectedToken)
        checkRequest(config, auth)
        return http.request(config)
    }

    let message = '連不上 API 或等待逾時，請檢查網路後重試。'
    if (status === 401) {
        message = '登入憑證已失效，請重新登入。'
    } else if (status === 403) {
        message = '目前的角色沒有這項操作權限。'
    } else if (code === '23505') {
        message = '商品貨號已使用，請更換貨號。'
    } else if (code === '23503') {
        message = '商品分類不存在，請重新選擇分類。'
    } else if (status === 409) {
        message = '資料發生衝突，請檢查輸入後重試。'
    } else if (status) {
        message = `API 無法完成操作（HTTP ${status}），請查看 Network 的回應。`
    }
    throw new Error(message, { cause: error })
})

export async function requestData(resource, options = {}) {
    const auth = useAuthStore()
    return http.request({ ...options, url: resource, sessionRevision: auth.revision })
}

export async function requestRows(resource, token, options = {}) {
    if (!token) throw new Error('請先登入。')
    const response = await requestData(resource, options)
    if (!Array.isArray(response.data)) throw new Error('API 回應格式與課程契約不符。')
    return response
}