import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authStorageKey, refreshSession, signInWithPassword, signOutSession } from '@/api/supabaseAuth.js'

export const useAuthStore = defineStore('auth', () => {
    const session = ref(null)
    const pending = ref(false)
    const revision = ref(0)
    const token = computed(() => session.value?.token ?? '')
    const userId = computed(() => session.value?.userId ?? null)
    let inFlight

    function saveSession(value) {
        session.value = value
        try {
            if (value) sessionStorage.setItem(authStorageKey, JSON.stringify(value))
            else sessionStorage.removeItem(authStorageKey)
        } catch {
            // If storage is unavailable, this tab still uses its in-memory session.
        }
    }

    function clearSession() {
        revision.value++
        inFlight = undefined
        saveSession(null)
    }

    function restoreSession() {
        try {
            const value = JSON.parse(sessionStorage.getItem(authStorageKey))
            if (value?.token && value.refreshToken && value.userId && Number.isFinite(value.expiresAt)) {
                saveSession(value)
            }
        } catch {
            clearSession()
        }
    }

    function parseSession(data) {
        const lifetime = Number(data.expires_in)
        if (!data.access_token || !data.refresh_token || !data.user?.id
            || !Number.isFinite(lifetime) || lifetime <= 0) {
            throw new Error('Auth 回應缺少有效的 Session 資訊。')
        }
        return {
            token: data.access_token,
            refreshToken: data.refresh_token,
            userId: data.user.id,
            expiresAt: Date.now() + lifetime * 1000,
        }
    }

    async function signIn(email, password) {
        if (pending.value) return

        pending.value = true
        try {
            const value = parseSession(await signInWithPassword(email, password))
            revision.value++
            saveSession(value)
        } catch (error) {
            if (!error.response) throw error
            throw new Error('無法登入，請確認練習帳密或稍後再試。', { cause: error })
        } finally {
            pending.value = false
        }
    }

    async function getAccessToken(rejectedToken) {
        const current = session.value
        if (!current || pending.value) throw new Error('請重新登入。')
        if (inFlight) return inFlight
        if (current.expiresAt - Date.now() > 30_000 && rejectedToken !== current.token) {
            return current.token
        }

        const expected = revision.value
        inFlight = (async () => {
            try {
                const next = parseSession(await refreshSession(current.refreshToken))
                if (revision.value !== expected || next.userId !== current.userId) {
                    throw new Error('登入狀態已改變。')
                }
                saveSession(next)
                return next.token
            } catch (error) {
                if (revision.value === expected) clearSession()
                throw new Error('無法續期，請重新登入。', { cause: error })
            } finally {
                if (revision.value === expected) inFlight = undefined
            }
        })()
        return inFlight
    }

    async function signOut() {
        if (pending.value) return
        const authorization = session.value ? getAccessToken() : null
        pending.value = true
        try {
            // Obtain a valid access token so Auth can revoke the current session.
            const currentToken = await authorization
            clearSession()
            if (currentToken) await signOutSession(currentToken)
        } catch (error) {
            if (session.value) clearSession()
            throw new Error('本分頁已登出，伺服器撤銷未確認。', { cause: error })
        } finally {
            pending.value = false
        }
    }

    restoreSession()
    return { token, userId, revision, pending, signIn, signOut, getAccessToken }
})