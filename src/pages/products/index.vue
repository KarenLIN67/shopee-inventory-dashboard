<script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import products from '../../mock/products.json'

  const route = useRoute()
  const visibleProducts = computed(() => {
    const category = route.query.category

    return products.filter(item => !category || String(item.category_id) === category)
  })
</script>

<template>
  <section>
    <h1>商品列表</h1>

    <ul>
      <li v-for="product in visibleProducts" :key="product.id">
        <router-link :to="`/products/${product.id}`">
          {{ product.name }}
        </router-link>
      </li>
    </ul>

    <p v-if="visibleProducts.length === 0">這個分類沒有商品。</p>
  </section>
</template>