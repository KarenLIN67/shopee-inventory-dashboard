import { readonly, ref } from 'vue'

const token = ref('')

export function useSandbox() {
    function connect(value) {
        const next = value.trim()
        if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(next)) return false

        token.value = next
        return true
    }

    function disconnect() {
        token.value = ''
    }

    return { token: readonly(token), connect, disconnect }
}