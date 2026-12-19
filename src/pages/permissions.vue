<script setup>
    import { ref } from 'vue'
    import { getCourseRole, listCourseUsers } from '@/api/courseRoles.js'
    import { loadProduct } from '@/api/products.js'
    import SandboxConnection from '@/components/SandboxConnection.vue'
    import { useAuthStore } from '@/stores/auth.js'

    const auth = useAuthStore()
    const productId = ref('')
    const result = ref('')
    const busy = ref(false)

    async function verify(check) {
        if (busy.value) return
        busy.value = true
        result.value = ''
        try {
            result.value = await check()
        } catch (error) {
            result.value = error.message
        } finally {
            busy.value = false
        }
    }

    function verifyProduct() {
        if (!/^[1-9]\d*$/.test(productId.value.trim())) {
            result.value = '請填入有效的商品 ID。'
            return
        }
        return verify(async () => {
            const row = await loadProduct(auth.token, productId.value.trim())
            return row ? `讀到商品：${row.name}` : 'API 沒有回傳這筆商品。'
        })
    }

    function verifyInParallel() {
        return verify(async () => {
            const [role, row] = await Promise.all([
                getCourseRole(),
                loadProduct(auth.token, productId.value.trim()),
            ])
            return `目前角色：${role}；商品：${row?.name ?? '查無資料'}`
        })
    }

    function verifyAdminApi() {
        return verify(async () => `管理 API 回傳 ${(await listCourseUsers()).length} 筆課程帳號。`)
    }
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">權限驗收</h1>

        <sandbox-connection />

        <v-text-field v-model="productId" inputmode="numeric" label="測試商品 ID" />

        <div class="d-flex flex-wrap ga-2">
            <v-btn :disabled="busy" @click="verifyProduct">查詢商品</v-btn>
            <v-btn :disabled="busy" @click="verifyInParallel">同時查角色和商品</v-btn>
            <v-btn :disabled="busy" @click="verifyAdminApi">驗證管理 API</v-btn>
            <v-btn to="/course-admin">開啟管理頁</v-btn>
        </div>

        <p v-if="result" class="mt-4" role="status">{{ result }}</p>
    </section>
</template>