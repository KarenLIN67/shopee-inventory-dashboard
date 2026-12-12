import axios from 'axios'

const baseURL = import.meta.env.VITE_SUPABASE_DATA_API_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const productFields = 'id,name,sku,description,category_id,price,stock'

async function getRows(resource, token, params, signal, headers = {}) {
    if (!baseURL || !key?.startsWith('sb_publishable_')) {
        throw new Error('請檢查 .env 的公開 Data API URL 與 publishable key，並重啟 Vite。')
    }

    const url = new URL(baseURL)
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.supabase.co') || url.pathname.replace(/\/$/, '') !== '/rest/v1') {
        throw new Error('Data API URL 請填入 Supabase Cloud 的 HTTPS /rest/v1 網址。')
    }

    const response = await axios.get(resource, {
        baseURL,
        params,
        signal,
        timeout: 8000,
        headers: {
            ...headers,
            apikey: key,
            Authorization: `Bearer ${token}`,
        },
    })
    if (!Array.isArray(response.data)) throw new Error('API 回應格式與課程契約不符。')
    return response
}

export async function loadInventory(token, signal) {
    const categories = await getRows('categories', token, {}, signal)
    const products = []
    const limit = 100

    for (let offset = 0; ; offset += limit) {
        const { data } = await getRows('products', token, {
            select: productFields, order: 'id.asc', limit, offset,
        }, signal)
        products.push(...data)
        if (data.length < limit) return { products, categories: categories.data }
    }
}

export async function loadProduct(token, id, signal) {
    if (!/^[1-9]\d*$/.test(id)) return null
    const { data } = await getRows('products', token, { id: `eq.${id}`, select: productFields }, signal)
    return data[0] ?? null
}

export async function loadProductPage(token, { page, size, sort }, signal) {
    const { data, headers } = await getRows('products', token, {
        select: productFields,
        limit: size,
        offset: (page - 1) * size,
        order: sort,
    }, signal, { Prefer: 'count=exact' })
    const totalText = headers['content-range']?.split('/', 2)[1]
    if (!/^\d+$/.test(totalText ?? '')) throw new Error('API 沒有回傳分頁總數。')
    return { items: data, total: Number(totalText) }
}