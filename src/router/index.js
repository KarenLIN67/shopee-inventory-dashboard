import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth.js'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

router.beforeEach(to => {
    const auth = useAuthStore()

    if (to.path === '/login' && auth.userId) return '/products'
    const needsAuth = /^\/(?:products|categories|dashboard)(?:\/|$)/.test(to.path)
    if (needsAuth && !auth.userId) return { path: '/login', query: { next: to.fullPath } }
    return true
})

export default router