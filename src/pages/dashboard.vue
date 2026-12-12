<script setup>
    import { storeToRefs } from 'pinia'
    import { computed } from 'vue'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import { useSandbox } from '@/composables/useSandbox.js'
    import { useInventoryStore } from '@/stores/inventory.js'

    const { token } = useSandbox()
    const inventory = useInventoryStore()
    const { productCount, totalStock, lowStockCount, status, error } = storeToRefs(inventory)
    const metrics = computed(() => [
        { title: '商品品項', value: productCount.value, icon: 'mdi-package-variant-closed' },
        { title: '庫存總件數', value: totalStock.value, icon: 'mdi-warehouse' },
        { title: '低庫存品項', value: lowStockCount.value, icon: 'mdi-alert-circle-outline' },
    ])
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">庫存總覽</h1>

        <sandbox-connection />

        <p v-if="!token">請先連線沙箱。</p>

        <p v-else-if="status === 'loading'" role="status">正在載入庫存統計…</p>

        <v-alert v-else-if="status === 'error'" type="error" variant="tonal">
            {{ error }}
            <v-btn variant="text" @click="inventory.load()">重試</v-btn>
        </v-alert>

        <template v-else-if="status === 'ready'">
            <v-row>
                <v-col v-for="metric in metrics" :key="metric.title" cols="12" md="4">
                    <v-card :prepend-icon="metric.icon" :subtitle="metric.title" variant="outlined">
                        <v-card-text class="text-h4">{{ metric.value }}</v-card-text>
                    </v-card>
                </v-col>
            </v-row>

            <v-btn class="mt-6" color="primary" to="/products">查看商品</v-btn>
        </template>
    </section>
</template>