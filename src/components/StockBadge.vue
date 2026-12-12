<script setup>
  import { computed } from 'vue'
  import { isLowStock } from '../composables/useStaticInventory.js'

  const props = defineProps({
    stock: { type: Number, required: true },
  })

  const status = computed(() => {
    if (props.stock === 0) return { label: '缺貨', color: 'error' }
    if (isLowStock(props.stock)) return { label: `低庫存 · ${props.stock} 件`, color: 'warning' }

    return { label: `${props.stock} 件`, color: 'success' }
  })
</script>

<template>
  <v-chip :color="status.color" size="small" variant="tonal">
    {{ status.label }}
  </v-chip>
</template>