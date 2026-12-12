<script setup>
    import { storeToRefs } from 'pinia'
    import { reactive, ref } from 'vue'
    import { useInventoryStore } from '@/stores/inventory.js'

    const props = defineProps({
        product: { type: Object, default: null },
    })
    const emit = defineEmits(['saved', 'cancel'])
    const inventory = useInventoryStore()
    const { categories, saving } = storeToRefs(inventory)
    const form = ref(null)
    const validating = ref(false)
    const error = ref('')
    const fields = reactive({
        name: props.product?.name ?? '',
        sku: props.product?.sku ?? '',
        category_id: props.product?.category_id ?? null,
        price: props.product?.price ?? '',
        stock: props.product?.stock ?? '',
        description: props.product?.description ?? '',
    })

    const text = value => String(value ?? '').trim()
    const required = value => Boolean(text(value)) || '請填寫此欄位。'
    const max = length => value => text(value).length <= length || `最多 ${length} 個字元。`
    function priceRule (value) {
  return (/^\d+(?:\.\d{1,2})?$/.test(text(value)) && Number(value) > 0 && Number(value) <= 9_999_999.99)
        || '請輸入大於 0 的價格，最多兩位小數。'
}
    function stockRule (value) {
  return (/^\d+$/.test(text(value)) && Number(value) <= 2_147_483_647)
        || '請輸入非負整數庫存。'
}

    async function submit() {
        if (saving.value || validating.value) return

        validating.value = true
        error.value = ''
        try {
            const { valid } = await form.value.validate()
            if (!valid) return

            const product = await inventory.save(props.product?.id, {
                name: text(fields.name),
                sku: text(fields.sku) || null,
                category_id: fields.category_id,
                price: Number(fields.price),
                stock: Number(fields.stock),
                description: text(fields.description) || null,
            })
            emit('saved', product)
        } catch (error_) {
            error.value = error_.message
        } finally {
            validating.value = false
        }
    }
</script>

<template>
    <v-form ref="form" :disabled="saving || validating" @submit.prevent="submit">
        <v-alert v-if="error" class="mb-4" type="error" variant="tonal">{{ error }}</v-alert>
        <v-text-field v-model="fields.name" label="商品名稱" :rules="[required, max(120)]" />
        <v-text-field v-model="fields.sku" label="商品貨號" :rules="[max(64)]" />

        <v-select
            v-model="fields.category_id"
            item-title="name"
            item-value="id"
            :items="categories"
            label="商品分類"
            :rules="[required]"
        />

        <v-text-field v-model="fields.price" inputmode="decimal" label="售價" :rules="[priceRule]" />
        <v-text-field v-model="fields.stock" inputmode="numeric" label="庫存數量" :rules="[stockRule]" />
        <v-textarea v-model="fields.description" label="商品描述" :rules="[max(2000)]" />

        <div class="d-flex ga-2 mt-4">
            <v-btn :disabled="saving || validating" variant="text" @click="emit('cancel')">取消</v-btn>
            <v-btn color="primary" :disabled="saving || validating" :loading="saving" type="submit">儲存商品</v-btn>
        </div>
    </v-form>
</template>