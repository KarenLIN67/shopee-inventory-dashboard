import axios from 'axios'
import { onMounted, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { useSandbox } from '@/composables/useSandbox.js'

export function useApiQuery(load, queryKey) {
    const { token } = useSandbox()
    const data = shallowRef(null)
    const loading = ref(false)
    const error = ref('')
    let active

    async function reload() {
        active?.abort()
        data.value = null
        error.value = ''
        loading.value = Boolean(token.value)
        if (!token.value) return

        const controller = new AbortController()
        active = controller
        try {
            const result = await load(token.value, controller.signal)
            if (!controller.signal.aborted) data.value = result
        } catch (error_) {
            if (controller.signal.aborted) return
            const status = error_.response?.status
            if (status === 401 || status === 403) {
                error.value = '沙箱憑證失效或沒有權限，請重新連線。'
            } else if (status) {
                error.value = `查詢失敗（HTTP ${status}），請查看 Network 的回應。`
            } else if (axios.isAxiosError(error_)) {
                error.value = '連不上 API 或等待逾時，請檢查網路後重試。'
            } else {
                error.value = error_.message
            }
        } finally {
            if (active === controller) {
                active = undefined
                loading.value = false
            }
        }
    }

    onMounted(reload)
    watch(queryKey ? [token, queryKey] : token, reload)
    onScopeDispose(() => active?.abort())

    return { token, data, loading, error, reload }
}