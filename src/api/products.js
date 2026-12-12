import { requestRows } from './http.js'

const fields = 'id,name,sku,description,category_id,price,stock'
const representation = 'return=representation'
const oneRow = `${representation}, handling=strict, max-affected=1`

export async function listProducts(token, signal) {
    const products = []
    const limit = 100
    for (let offset = 0; ; offset += limit) {
        const { data } = await requestRows('products', token, {
            params: { select: fields, order: 'id.asc', limit, offset },
            signal,
        })
        products.push(...data)
        if (data.length < limit) return products
    }
}

export async function loadProduct(token, id, signal) {
    if (!/^[1-9]\d*$/.test(String(id))) return null
    const { data } = await requestRows('products', token, {
        params: { id: `eq.${id}`, select: fields },
        signal,
    })
    return data[0] ?? null
}

export async function loadProductPage(token, { page, size, sort }, signal) {
    const { data, headers } = await requestRows('products', token, {
        params: { select: fields, limit: size, offset: (page - 1) * size, order: sort },
        headers: { Prefer: 'count=exact' },
        signal,
    })
    const totalText = headers['content-range']?.split('/', 2)[1]
    if (!/^\d+$/.test(totalText ?? '')) throw new Error('API 沒有回傳分頁總數。')
    return { items: data, total: Number(totalText) }
}

function productIdFilter(id) {
    if (!/^[1-9]\d*$/.test(String(id))) throw new Error('商品 ID 格式有誤。')
    return { id: `eq.${id}` }
}

function requireOneRow(rows) {
    if (rows.length !== 1) throw new Error('商品不存在或目前無法操作，請重新查詢。')
    return rows[0]
}

export async function saveProduct(token, id, body, signal) {
    const editing = id != null
    const { data } = await requestRows('products', token, {
        method: editing ? 'patch' : 'post',
        params: editing ? productIdFilter(id) : undefined,
        headers: { Prefer: editing ? oneRow : representation },
        data: body,
        signal,
    })
    return requireOneRow(data)
}

export async function deleteProduct(token, id, signal) {
    const { data } = await requestRows('products', token, {
        method: 'delete',
        params: productIdFilter(id),
        headers: { Prefer: oneRow },
        signal,
    })
    return requireOneRow(data)
}