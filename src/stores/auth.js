import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { authStorageKey, signInWithPassword, signOutSession } from '@/api/supabaseAuth.js'

export const useAuthStore = defineStore('auth', () => {
    const session = ref(null)
    const pending = ref(false)
    const token = computed(() => session.value?.token ?? '')
    const userId = computed(() => session.value?.userId ?? null)
    let expiryTimer

    function clearSession() {
        clearTimeout(expiryTimer)
        session.value = null
        try {
            sessionStorage.removeItem(authStorageKey)
        } catch {
            // The in-memory session has already been cleared.
        }
    }

    function applySession(value) {
        clearTimeout(expiryTimer)
        session.value = value
        expiryTimer = setTimeout(clearSession, Math.max(0, value.expiresAt - Date.now()))
    }

    function restoreSession() {
        try {
            const raw = sessionStorage.getItem(authStorageKey)
            if (!raw) return

            const value = JSON.parse(raw)
            if (value?.token && value.userId && Number.isFinite(value.expiresAt)
                && value.expiresAt > Date.now()) {
                applySession(value)
                return
            }
        } catch {
            // Storage may be unavailable or contain invalid data.
        }
        clearSession()
    }

    async function signIn(email, password) {
        if (pending.value) return

        pending.value = true
        try {
            const data = await signInWithPassword(email, password)
            const lifetime = Number(data.expires_in)
            if (!data.access_token || !data.user?.id || !Number.isFinite(lifetime) || lifetime <= 0) {
                throw new Error('登入回應缺少有效的 Session 資訊。')
            }

            const value = {
                token: data.access_token,
                userId: data.user.id,
                expiresAt: Date.now() + lifetime * 1000,
            }
            applySession(value)
            try {
                sessionStorage.setItem(authStorageKey, JSON.stringify(value))
            } catch {
                // The current page can still use the in-memory session.
            }
        } catch (error) {
            const status = error.response?.status
            if (!status) throw error

            const message = status === 429 ? '嘗試次數過多，請稍後再試。' : '無法登入，請確認練習帳密或稍後再試。'
            throw new Error(message, { cause: error })
        } finally {
            pending.value = false
        }
    }

    async function signOut() {
        if (pending.value) return

        const currentToken = token.value
        pending.value = true
        try {
            if (currentToken) await signOutSession(currentToken)
        } catch (error) {
            if (error.response?.status !== 401) {
                throw new Error('伺服器登出未確認，本分頁已清除登入。', { cause: error })
            }
        } finally {
            clearSession()
            pending.value = false
        }
    }

    restoreSession()
    onScopeDispose(() => clearTimeout(expiryTimer))

    return { token, userId, pending, signIn, signOut }
})