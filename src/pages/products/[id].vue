<script setup>
    import { storeToRefs } from 'pinia'
    import { computed, ref, watch } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import { loadProduct } from '@/api/inventoryReads.js'
    import ProductForm from '@/components/ProductForm.vue'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import StockBadge from '@/components/StockBadge.vue'
    import { useApiQuery } from '@/composables/useApiQuery.js'
    import { useNotification } from '@/composables/useNotification.js'
    import { useInventoryStore } from '@/stores/inventory.js'

    const route = useRoute()
    const router = useRouter()
    const { notify } = useNotification()
    const inventory = useInventoryStore()
    const { categories, saving } = storeToRefs(inventory)
    const productId = computed(() => String(route.params.id ?? ''))
    const { token, data: product, loading, error, reload } = useApiQuery(
        (activeToken, signal) => loadProduct(activeToken, productId.value, signal),
        productId,
    )
    const editing = ref(false)
    const confirming = ref(false)
    const removeError = ref('')

    watch([token, productId], () => {
        editing.value = false
        confirming.value = false
        removeError.value = ''
    })

    function saved() {
        editing.value = false
        notify('已更新商品')
        reload()
    }

    async function remove() {
        if (!product.value || saving.value) return

        const id = product.value.id
        removeError.value = ''
        try {
            await inventory.remove(id)
            if (productId.value !== String(id)) return

            confirming.value = false
            notify('已刪除商品')
            router.push('/products')
        } catch (error_) {
            removeError.value = error_.message
        }
    }
</script>

<template>
    <section>
        <v-btn class="mb-4" to="/products" variant="text">返回商品列表</v-btn>

        <sandbox-connection />

        <p v-if="!token">請先連線沙箱。</p>
        <p v-else-if="loading" role="status">正在載入商品…</p>

        <v-alert v-else-if="error" type="error" variant="tonal">
            {{ error }}
            <v-btn variant="text" @click="reload">重試</v-btn>
        </v-alert>

        <v-card v-else-if="product" :title="product.name" variant="outlined">
            <v-card-text>
                <p>貨號 {{ product.sku || '未設定' }}</p>
                <p>{{ product.description || '目前沒有商品描述。' }}</p>
                <stock-badge :stock="product.stock" />
            </v-card-text>

            <v-card-actions>
                <v-btn :disabled="saving || categories.length === 0" @click="editing = true">編輯商品</v-btn>
                <v-btn color="error" :disabled="saving" @click="confirming = true">刪除商品</v-btn>
            </v-card-actions>
        </v-card>

        <p v-else role="status">找不到商品。</p>

        <v-dialog v-if="product" v-model="editing" max-width="640" :persistent="saving">
            <v-card title="編輯商品">
                <v-card-text>
                    <product-form :key="product.id" :product="product" @cancel="editing = false" @saved="saved" />
                </v-card-text>
            </v-card>
        </v-dialog>

        <v-dialog v-model="confirming" max-width="420" :persistent="saving">
            <v-card title="確認刪除">
                <v-card-text>
                    確定刪除「{{ product?.name }}」？
                    <v-alert v-if="removeError" class="mt-4" type="error">{{ removeError }}</v-alert>
                </v-card-text>

                <v-card-actions>
                    <v-spacer />
                    <v-btn :disabled="saving" @click="confirming = false">取消</v-btn>
                    <v-btn color="error" :disabled="saving" :loading="saving" @click="remove">確認刪除</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </section>
</template>