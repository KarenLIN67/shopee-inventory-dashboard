import axios from 'axios'

const apiUrl = import.meta.env.VITE_SUPABASE_DATA_API_URL ?? ''
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
const isCloudApi = /^https:\/\/[a-z0-9-]+\.supabase\.co\/rest\/v1\/?$/i.test(apiUrl)

export const authStorageKey = `shopee-inventory:auth:v2:${apiUrl}`

const authHttp = axios.create({
    baseURL: isCloudApi ? `${new URL(apiUrl).origin}/auth/v1` : undefined,
    timeout: 8000,
})

authHttp.interceptors.request.use(config => {
    if (!isCloudApi || !key.startsWith('sb_publishable_')) {
        throw new Error('請檢查 Supabase Cloud URL 與 publishable key，並重啟 Vite。')
    }
    config.headers.set('apikey', key)
    return config
})

export async function signInWithPassword(email, password) {
    const { data } = await authHttp.post('token', { email, password }, {
        params: { grant_type: 'password' },
    })
    return data
}

export async function refreshSession(refreshToken) {
    const { data } = await authHttp.post('token', { refresh_token: refreshToken }, {
        params: { grant_type: 'refresh_token' },
    })
    return data
}

export async function signOutSession(token) {
    await authHttp.post('logout', undefined, {
        params: { scope: 'local' },
        headers: { Authorization: `Bearer ${token}` },
    })
}