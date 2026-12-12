import { requestRows } from './http.js'

export async function listCategories(token, signal) {
    const { data } = await requestRows('categories', token, { signal })
    return data
}