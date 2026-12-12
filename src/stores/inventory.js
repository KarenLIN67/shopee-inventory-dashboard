import axios from 'axios'
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { deleteProduct, loadInventory, saveProduct } from '@/api/inventoryReads.js'
import { useSandbox } from '@/composables/useSandbox.js'
import { isLowStock } from '@/composables/useStaticInventory.js'

export const useInventoryStore = defineStore('inventory', () => {
    const { token } = useSandbox()
    const products = shallowRef([])
    const categories = shallowRef([])
    const status = ref('idle')
    const error = ref('')
    const saving = ref(false)
    let activeMutation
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

    async function mutate(write) {
        if (!token.value) throw new Error('請先連線沙箱。')
        if (saving.value) throw new Error('上一個操作還在處理。')

        const controller = new AbortController()
        activeMutation = controller
        saving.value = true
        try {
            const row = await write(token.value, controller.signal)
            if (activeMutation !== controller) throw new Error('沙箱已切換，請重新查詢。')

            active?.abort()
            active = undefined
            await load()
            if (activeMutation !== controller) throw new Error('沙箱已切換，請重新查詢。')
            return row
        } catch (error_) {
            if (error_.response?.status === 409) {
                throw new Error('商品貨號或分類發生衝突，請檢查欄位後重試。', { cause: error_ })
            }
            if (error_.response?.status === 401 || error_.response?.status === 403) {
                throw new Error('沙箱憑證失效或無權限，請重新連線。', { cause: error_ })
            }
            throw error_
        } finally {
            if (activeMutation === controller) {
                activeMutation = undefined
                saving.value = false
            }
        }
    }

    function save(id, body) {
        return mutate((activeToken, signal) => saveProduct(activeToken, id, body, signal))
    }

    function remove(id) {
        return mutate((activeToken, signal) => deleteProduct(activeToken, id, signal))
    }

    watch(token, () => {
        activeMutation?.abort()
        activeMutation = undefined
        saving.value = false
        active?.abort()
        active = undefined
        products.value = []
        categories.value = []
        error.value = ''
        status.value = 'idle'
        if (token.value) void load()
    }, { immediate: true, flush: 'sync' })

    onScopeDispose(() => {
        active?.abort()
        activeMutation?.abort()
    })

    return { products, categories, status, error, productCount, totalStock, lowStockCount, load, saving, save, remove }
})