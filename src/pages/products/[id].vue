<script setup>
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import products from '../../mock/products.json'

  const route = useRoute()
  const router = useRouter()
  const product = computed(() => products.find(item => String(item.id) === route.params.id))
</script>

<template>
  <section>
    <div v-if="product">
      <h1>{{ product.name }}</h1>
      <p>貨號 {{ product.sku }} · 庫存 {{ product.stock }} 件</p>
    </div>

    <h1 v-else>找不到商品</h1>

    <v-btn variant="text" @click="router.push('/products')">
      返回商品列表
    </v-btn>
  </section>
</template>