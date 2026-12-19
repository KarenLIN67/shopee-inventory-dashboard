<script setup>
    import { storeToRefs } from 'pinia'
    import { ref, watch } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import { useAuthStore } from '@/stores/auth.js'

    const auth = useAuthStore()
    const { userId, pending } = storeToRefs(auth)
    const router = useRouter()
    const route = useRoute()
    const message = ref('')

    watch(userId, (current, previous) => {
        if (!current && previous && !pending.value) {
            void router.replace({ path: '/login', query: { next: route.fullPath } })
        }
    })

    async function logout() {
        message.value = ''
        try {
            await auth.signOut()
            await router.replace('/login')
        } catch (error) {
            message.value = error.message
        }
    }
</script>

<template>
    <div class="mb-4">
        <div v-if="userId" class="d-flex align-center ga-2">
            <span>已登入</span>
            <v-btn :disabled="pending" size="small" variant="text" @click="logout">登出</v-btn>
        </div>

        <v-btn v-else to="/login" variant="text">前往登入</v-btn>

        <v-alert v-if="message" role="alert" type="error" variant="tonal">{{ message }}</v-alert>
    </div>
</template>