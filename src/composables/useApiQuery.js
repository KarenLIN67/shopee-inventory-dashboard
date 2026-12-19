import { onMounted, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { useSandbox } from '@/composables/useSandbox.js'

export function useApiQuery(load, queryKey) {
    const { token, userId } = useSandbox()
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
            error.value = error_.message
        } finally {
            if (active === controller) {
                active = undefined
                loading.value = false
            }
        }
    }

    onMounted(reload)
    watch(queryKey ? [userId, queryKey] : userId, reload, { flush: 'sync' })
    onScopeDispose(() => active?.abort())

    return { token, userId, data, loading, error, reload }
}