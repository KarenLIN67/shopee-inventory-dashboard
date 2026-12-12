<script setup>
  import { useStaticInventory } from '../composables/useStaticInventory.js'

  const { products, totalStock, lowStockCount } = useStaticInventory()
  const metrics = [
    { title: '商品品項', value: products.length, icon: 'mdi-package-variant-closed' },
    { title: '庫存總件數', value: totalStock, icon: 'mdi-warehouse' },
    { title: '低庫存品項', value: lowStockCount, icon: 'mdi-alert-circle-outline' },
  ]
</script>

<template>
  <section>
    <h1 class="text-h4 mb-2">庫存總覽</h1>
    <p class="mb-6">查看賣場商品與待補貨數量。</p>

    <v-row>
      <v-col v-for="metric in metrics" :key="metric.title" cols="12" md="4">
        <v-card :prepend-icon="metric.icon" :subtitle="metric.title" variant="outlined">
          <v-card-text class="text-h4">
            {{ metric.value }}
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-btn class="mt-6" color="primary" to="/products">查看商品</v-btn>
  </section>
</template>