<script setup>
    import { storeToRefs } from 'pinia'
    import { ref } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import { useAuthStore } from '@/stores/auth.js'

    const auth = useAuthStore()
    const { pending } = storeToRefs(auth)
    const route = useRoute()
    const router = useRouter()
    const email = ref('')
    const password = ref('')
    const message = ref('')

    async function submit() {
        if (pending.value) return
        message.value = ''
        try {
            await auth.signIn(email.value.trim(), password.value)
            const next = route.query.next
            const destination = typeof next === 'string' && /^\/(?:dashboard|categories|products|permissions|course-admin)(?:[/?#]|$)/.test(next)
                && !next.includes('\\') ? next : '/products'
            await router.replace(destination)
        } catch (error) {
            message.value = error.message
        } finally {
            password.value = ''
        }
    }
</script>

<template>
    <v-card class="mx-auto pa-6" max-width="480" title="登入庫存工作台">
        <form @submit.prevent="submit">
            <v-text-field v-model="email" autocomplete="username" label="電子郵件" required type="email" />
            <v-text-field v-model="password" autocomplete="current-password" label="密碼" required type="password" />

            <v-alert v-if="message" class="mb-4" role="alert" type="error" variant="tonal">
                {{ message }}
            </v-alert>

            <v-btn color="primary" :disabled="pending" :loading="pending" type="submit">登入</v-btn>
        </form>
    </v-card>
</template>