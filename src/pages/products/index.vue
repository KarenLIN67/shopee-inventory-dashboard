<script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import StockBadge from '../../components/StockBadge.vue'
  import { useStaticInventory } from '../../composables/useStaticInventory.js'

  const route = useRoute()
  const { products } = useStaticInventory()
  const currency = new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD' })
  const headers = [
    { title: '商品', key: 'name' },
    { title: '貨號', key: 'sku' },
    { title: '售價', key: 'price' },
    { title: '庫存', key: 'stock' },
  ]

  const visibleProducts = computed(() => {
    const category = route.query.category

    return products.filter(product => !category || String(product.category_id) === category)
  })
</script>

<template>
  <section>
    <h1 class="text-h4 mb-4">商品列表</h1>

    <v-card variant="outlined">
      <v-data-table
        :headers="headers"
        :items="visibleProducts"
        :items-per-page="5"
        no-data-text="這個分類沒有商品。"
      >
        <template #item.name="{ item }">
          <router-link :to="`/products/${item.id}`">
            {{ item.name }}
          </router-link>
        </template>

        <template #item.price="{ value }">
          {{ currency.format(value) }}
        </template>

        <template #item.stock="{ value }">
          <stock-badge :stock="value" />
        </template>
      </v-data-table>
    </v-card>
  </section>
</template>