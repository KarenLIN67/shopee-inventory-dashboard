<script setup>
    const swaggerUrl = import.meta.env.DEV ? '/swagger.html' : null
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">API 操作卡</h1>

        <v-card class="pa-4" variant="outlined">
            <p>登入後，在商品頁完成新增、查詢、修改和刪除，再用 DevTools Network 核對請求。</p>

            <v-btn v-if="swaggerUrl" class="mt-4" :href="swaggerUrl" rel="noopener" target="_blank">
                開啟 Swagger UI
            </v-btn>
        </v-card>
    </section>
</template>