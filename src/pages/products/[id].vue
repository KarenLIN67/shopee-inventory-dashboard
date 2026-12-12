<script setup>
    import { computed } from 'vue'
    import { useRoute } from 'vue-router'
    import { loadProduct } from '@/api/inventoryReads.js'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import StockBadge from '@/components/StockBadge.vue'
    import { useApiQuery } from '@/composables/useApiQuery.js'

    const route = useRoute()
    const productId = computed(() => String(route.params.id ?? ''))
    const { token, data: product, loading, error, reload } = useApiQuery(
        (activeToken, signal) => loadProduct(activeToken, productId.value, signal),
        productId,
    )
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
        </v-card>

        <p v-else role="status">找不到商品。</p>
    </section>
</template>