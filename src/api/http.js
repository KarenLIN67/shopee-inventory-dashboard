import axios from 'axios'

const baseURL = import.meta.env.VITE_SUPABASE_DATA_API_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const http = axios.create({ baseURL, timeout: 8000 })

http.interceptors.request.use(config => {
    const local = import.meta.env.DEV && baseURL === '/rest/v1'
    const cloud = /^https:\/\/[a-z0-9-]+\.supabase\.co\/rest\/v1\/?$/i.test(baseURL ?? '')
    const publicKey = key?.startsWith('sb_publishable_')
    if ((!cloud && !local) || !publicKey) {
        throw new Error('請檢查 .env 的 Data API URL 與公開金鑰，並重啟 Vite。')
    }
    config.headers.set('apikey', key)
    return config
})

http.interceptors.response.use(response => response, error => {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    const code = error.response?.data?.code
    let message = '連不上 API 或等待逾時，請檢查網路後重試。'
    if (status === 401 || status === 403) {
        message = '沙箱憑證失效或沒有權限，請重新連線。'
    } else if (code === '23505') {
        message = '商品貨號已使用，請更換貨號。'
    } else if (code === '23503') {
        message = '商品分類不存在，請重新選擇分類。'
    } else if (status === 409) {
        message = '資料發生衝突，請檢查輸入後重試。'
    } else if (status) {
        message = `API 無法完成操作（HTTP ${status}），請查看 Network 的回應。`
    }
    return Promise.reject(new Error(message, { cause: error }))
})

export async function requestRows(resource, token, options = {}) {
    const response = await http.request({
        ...options,
        url: resource,
        headers: { ...options.headers, Authorization: `Bearer ${token}` },
    })
    if (!Array.isArray(response.data)) throw new Error('API 回應格式與課程契約不符。')
    return response
}