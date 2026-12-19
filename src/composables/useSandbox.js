import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth.js'

export function useSandbox() {
    const { token, userId } = storeToRefs(useAuthStore())
    return { token, userId }
}