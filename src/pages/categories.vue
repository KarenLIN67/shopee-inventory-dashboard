<template>
  <section>
    <h1>商品分類</h1>

    <ul>
      <li>
        <router-link :to="{ path: '/products', query: { category: 1 } }">
          3C 配件
        </router-link>
      </li>

      <li>
        <router-link :to="{ path: '/products', query: { category: 2 } }">
          包裝耗材
        </router-link>
      </li>
    </ul>
  </section>
</template>