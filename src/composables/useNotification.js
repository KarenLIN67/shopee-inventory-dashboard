import { ref } from 'vue'

const notice = ref({ open: false, text: '' })

export function useNotification() {
    function notify(text) {
        notice.value = { open: true, text }
    }

    return { notice, notify }
}