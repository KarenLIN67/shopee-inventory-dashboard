import axios from 'axios'
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { loadInventory } from '@/api/inventoryReads.js'
import { useSandbox } from '@/composables/useSandbox.js'
import { isLowStock } from '@/composables/useStaticInventory.js'

export const useInventoryStore = defineStore('inventory', () => {
    const { token } = useSandbox()
    const products = shallowRef([])
    const categories = shallowRef([])
    const status = ref('idle')
    const error = ref('')
    let active

    const productCount = computed(() => products.value.length)
    const totalStock = computed(() => products.value.reduce((sum, item) => sum + item.stock, 0))
    const lowStockCount = computed(() => products.value.filter(item => isLowStock(item.stock)).length)

    async function load() {
        if (!token.value || active) return

        const controller = new AbortController()
        active = controller
        status.value = 'loading'
        error.value = ''
        try {
            const result = await loadInventory(token.value, controller.signal)
            if (active !== controller) return

            products.value = result.products
            categories.value = result.categories
            status.value = 'ready'
        } catch (error_) {
            if (active !== controller) return

            const code = error_.response?.status
            if (code === 401 || code === 403) {
                error.value = '沙箱憑證失效或沒有權限，請重新連線。'
            } else if (code) {
                error.value = `查詢失敗（HTTP ${code}），請查看 Network 的回應。`
            } else if (axios.isAxiosError(error_)) {
                error.value = '連不上 API 或等待逾時，請檢查網路後重試。'
            } else {
                error.value = error_.message
            }
            status.value = 'error'
        } finally {
            if (active === controller) active = undefined
        }
    }

    watch(token, () => {
        active?.abort()
        active = undefined
        products.value = []
        categories.value = []
        error.value = ''
        status.value = 'idle'
        if (token.value) void load()
    }, { immediate: true, flush: 'sync' })

    onScopeDispose(() => active?.abort())

    return { products, categories, status, error, productCount, totalStock, lowStockCount, load }
})