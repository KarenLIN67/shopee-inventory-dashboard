<script setup>
    import { storeToRefs } from 'pinia'
    import { computed, ref, watch } from 'vue'
    import { useRoute } from 'vue-router'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import StockBadge from '@/components/StockBadge.vue'
    import { usePagination } from '@/composables/usePagination.js'
    import { useSandbox } from '@/composables/useSandbox.js'
    import { useInventoryStore } from '@/stores/inventory.js'

    const route = useRoute()
    const { token } = useSandbox()
    const inventory = useInventoryStore()
    const { products, categories, status, error } = storeToRefs(inventory)
    const category = ref(route.query.category ? Number(route.query.category) : null)
    const search = ref('')
    const { page } = usePagination(search, category)
    const currency = new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD' })
    const headers = [
        { title: '商品', key: 'name' },
        { title: '貨號', key: 'sku' },
        { title: '售價', key: 'price' },
        { title: '庫存', key: 'stock' },
    ]

    watch(() => route.query.category, value => {
        category.value = value ? Number(value) : null
    })

    const visibleProducts = computed(() => {
        const term = (search.value ?? '').trim().toLowerCase()
        return products.value.filter(product =>
            (!category.value || product.category_id === category.value)
            && [product.name, product.sku].some(value => value?.toLowerCase().includes(term)),
        )
    })
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">商品列表</h1>

        <v-btn class="mb-4" color="primary" to="/products/create">新增商品</v-btn>

        <sandbox-connection />

        <p v-if="!token">請先連線沙箱。</p>

        <p v-else-if="status === 'loading'" role="status">
            <v-progress-circular indeterminate size="20" />
            正在載入商品…
        </p>

        <v-alert v-else-if="status === 'error'" type="error" variant="tonal">
            {{ error }}
            <v-btn variant="text" @click="inventory.load()">重試</v-btn>
        </v-alert>

        <v-card v-else-if="status === 'ready'" variant="outlined">
            <div class="d-flex flex-wrap ga-3 pa-4">
                <v-text-field v-model="search" clearable label="搜尋商品或貨號" />

                <v-select
                    v-model="category"
                    clearable
                    item-title="name"
                    item-value="id"
                    :items="categories"
                    label="分類"
                />
            </div>

            <v-data-table
                v-if="visibleProducts.length > 0"
                v-model:page="page"
                :headers="headers"
                :items="visibleProducts"
                :items-per-page="5"
            >
                <template #item.name="{ item }">
                    <router-link :to="`/products/${item.id}`">{{ item.name }}</router-link>
                </template>

                <template #item.price="{ value }">
                    {{ currency.format(value) }}
                </template>

                <template #item.stock="{ value }">
                    <stock-badge :stock="value" />
                </template>
            </v-data-table>

            <p v-else class="pa-4">{{ products.length > 0 ? '找不到符合條件的商品。' : '沙箱目前沒有商品。' }}</p>
        </v-card>
    </section>
</template>