<script setup>
    import { ref } from 'vue'

    const isDev = import.meta.env.DEV
    const token = ref('')
    const pending = ref(false)
    const message = ref('')

    async function getAccessToken() {
        if (!import.meta.env.DEV || pending.value) return

        token.value = ''
        message.value = ''
        pending.value = true

        try {
            const response = await fetch('/__ch04/access-token', { method: 'POST' })
            const data = await response.json()
            if (!response.ok) throw new Error(data.message)
            token.value = data.access_token
        } catch (error) {
            message.value = error.message
        } finally {
            pending.value = false
        }
    }

    async function copyToken() {
        try {
            await navigator.clipboard.writeText(token.value)
            message.value = '已複製 access token。請貼到 Swagger 的 sandboxToken。'
        } catch {
            message.value = '自動複製失敗。請選取文字後手動複製。'
        }
    }
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">API 操作卡</h1>

        <v-card class="pa-4" variant="outlined">
            <p class="mb-4">使用自己的教學沙箱練習。</p>

            <ol class="ps-5">
                <li>GET 讀取分類。</li>
                <li>POST 新增一件測試商品並記下 ID。</li>
                <li>GET 讀回剛新增的商品。</li>
                <li>PATCH 更新庫存後，用 GET 確認。</li>
                <li>DELETE 刪除本次新增的商品，再查詢同一個 ID。</li>
            </ol>

            <div v-if="isDev" class="mt-4">
                <div class="d-flex flex-wrap ga-2">
                    <v-btn :disabled="pending" :loading="pending" @click="getAccessToken">
                        模擬登入取得 access token
                    </v-btn>

                    <v-btn href="/swagger.html" rel="noopener" target="_blank">
                        開啟 Swagger UI
                    </v-btn>
                </div>

                <div v-if="token" class="mt-4">
                    <v-textarea
                        label="Access token"
                        :model-value="token"
                        readonly
                        rows="3"
                    />

                    <v-btn @click="copyToken">複製 access token</v-btn>
                </div>

                <p v-if="message" class="mt-3" role="status">{{ message }}</p>
            </div>
        </v-card>
    </section>
</template>