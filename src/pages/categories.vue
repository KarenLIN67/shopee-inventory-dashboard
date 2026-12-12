<script setup>
    import { storeToRefs } from 'pinia'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import { useSandbox } from '@/composables/useSandbox.js'
    import { useInventoryStore } from '@/stores/inventory.js'

    const { token } = useSandbox()
    const inventory = useInventoryStore()
    const { categories, status, error } = storeToRefs(inventory)
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">商品分類</h1>

        <sandbox-connection />

        <p v-if="!token">請先連線沙箱。</p>

        <p v-else-if="status === 'loading'" role="status">正在載入分類…</p>

        <v-alert v-else-if="status === 'error'" type="error" variant="tonal">
            {{ error }}
            <v-btn variant="text" @click="inventory.load()">重試</v-btn>
        </v-alert>

        <template v-else-if="status === 'ready'">
            <v-list v-if="categories.length > 0">
                <v-list-item
                    v-for="category in categories"
                    :key="category.id"
                    :title="category.name"
                    :to="{ path: '/products', query: { category: category.id } }"
                />
            </v-list>

            <p v-else>沙箱目前沒有分類。</p>
        </template>
    </section>
</template>