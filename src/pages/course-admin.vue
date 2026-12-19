<script setup>
    import SandboxConnection from '@/components/SandboxConnection.vue'

    definePage({ meta: { requiresAdmin: true } })
</script>

<template>
    <section>
        <h1 class="text-h4 mb-4">課程管理頁</h1>

        <sandbox-connection />

        <v-btn to="/permissions">回到權限驗收</v-btn>
    </section>
</template>