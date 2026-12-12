<script setup>
    import { ref } from 'vue'
    import { useSandbox } from '@/composables/useSandbox.js'

    const { token, connect, disconnect } = useSandbox()
    const draft = ref('')
    const message = ref('')

    function submit() {
        if (!connect(draft.value)) {
            message.value = '請貼上 Ch04 取得的使用者 access token。'
            return
        }
        draft.value = ''
        message.value = ''
    }
</script>

<template>
    <div class="mb-4">
        <form v-if="!token" @submit.prevent="submit">
            <v-text-field
                v-model="draft"
                autocomplete="off"
                :error-messages="message"
                label="沙箱 access token"
                type="password"
            />

            <v-btn color="primary" type="submit">連線沙箱</v-btn>
        </form>

        <div v-else class="d-flex align-center ga-2">
            <span>已設定沙箱 token</span>
            <v-btn size="small" variant="text" @click="disconnect">中斷連線</v-btn>
        </div>
    </div>
</template>