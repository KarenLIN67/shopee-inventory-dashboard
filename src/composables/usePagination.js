import { ref, watch } from 'vue'

export function usePagination(search, category) {
    const page = ref(1)
    watch([search, category], () => {
        page.value = 1
    })
    return { page }
}