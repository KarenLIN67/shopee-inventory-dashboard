<script setup>
    import { storeToRefs } from 'pinia'
    import { useRouter } from 'vue-router'
    import ProductForm from '@/components/ProductForm.vue'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import { useNotification } from '@/composables/useNotification.js'
    import { useSandbox } from '@/composables/useSandbox.js'
    import { useInventoryStore } from '@/stores/inventory.js'

    const router = useRouter()
    const { token } = useSandbox()
    const { notify } = useNotification()
    const inventory = useInventoryStore()
    const { categories, error, status } = storeToRefs(inventory)

    function saved(product) {
        notify('已新增商品')
        router.push(`/products/${product.id}`)
    }
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">新增商品</h1>

        <sandbox-connection />

        <p v-if="!token">請先連線沙箱。</p>
        <p v-else-if="categories.length === 0 && status === 'loading'" role="status">正在載入分類…</p>

        <v-alert v-else-if="categories.length === 0 && status === 'error'" type="error">
            {{ error }}
            <v-btn variant="text" @click="inventory.load()">重試</v-btn>
        </v-alert>

        <p v-else-if="categories.length === 0">目前沒有可用的分類。</p>

        <v-card v-else class="pa-4" variant="outlined">
            <product-form @cancel="router.push('/products')" @saved="saved" />
        </v-card>
    </section>
</template>