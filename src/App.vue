<script setup>
  import { ref, watch } from 'vue'
  import { useDisplay } from 'vuetify'
  import { useNotification } from '@/composables/useNotification.js'

  const { notice } = useNotification()
  const { mdAndUp } = useDisplay()
  const drawer = ref(mdAndUp.value)
  const mainContent = ref(null)
  const links = [
    { title: '庫存總覽', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
    { title: '商品列表', icon: 'mdi-package-variant-closed', to: '/products' },
    { title: '商品分類', icon: 'mdi-shape-outline', to: '/categories' },
    { title: '關於賣場', icon: 'mdi-information-outline', to: '/about' },
    { title: 'API 操作卡', icon: 'mdi-api', to: '/api-practice' },
  ]

  watch(mdAndUp, desktop => {
    drawer.value = desktop
  })
</script>

<template>
  <v-app>
    <a
      class="skip-link"
      href="#main-content"
      @click.prevent="mainContent?.focus()"
    >
      跳至主要內容
    </a>

    <v-app-bar title="青禾配件｜賣場庫存">
      <template v-if="!mdAndUp" #prepend>
        <v-app-bar-nav-icon
          :aria-expanded="drawer"
          :aria-label="drawer ? '關閉導覽' : '開啟導覽'"
          @click="drawer = !drawer"
        />
      </template>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" :permanent="mdAndUp" :temporary="!mdAndUp">
      <v-list aria-label="主要導覽" nav>
        <v-list-item
          v-for="link in links"
          :key="link.to"
          color="primary"
          :prepend-icon="link.icon"
          :title="link.title"
          :to="link.to"
          @click="!mdAndUp && (drawer = false)"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <div id="main-content" ref="mainContent" tabindex="-1">
        <v-container class="py-6">
          <router-view />
        </v-container>
      </div>
    </v-main>

    <v-snackbar v-model="notice.open">{{ notice.text }}</v-snackbar>

  </v-app>
</template>

<style scoped>
  .skip-link {
    position: fixed;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    z-index: 3000;
    padding: 0.5rem 1rem;
    background: rgb(var(--v-theme-surface));
    color: rgb(var(--v-theme-on-surface));
    transform: translateY(-200%);
  }

  .skip-link:focus {
    transform: none;
  }
</style>