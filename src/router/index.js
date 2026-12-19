import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { getCourseRole } from '@/api/courseRoles.js'
import { useAuthStore } from '@/stores/auth.js'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

router.beforeEach(async to => {
    const auth = useAuthStore()
    const login = { path: '/login', query: { next: to.fullPath } }
    if (to.path === '/login' && auth.userId) return '/products'
    const needsAuth = /^\/(?:products|categories|dashboard|permissions|course-admin)(?:\/|$)/.test(to.path)
    if (needsAuth && !auth.userId) return login

    if (to.meta.requiresAdmin) {
        try {
            if (await getCourseRole() === 'admin') return true
        } catch {
            if (!auth.userId) return login
        }
        return { path: '/permissions', query: { denied: '1' } }
    }

    return true
})

export default router