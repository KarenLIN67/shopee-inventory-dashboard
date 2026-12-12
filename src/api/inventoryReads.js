import { listCategories } from './categories.js'
import { listProducts } from './products.js'

export { deleteProduct, loadProduct, loadProductPage, saveProduct } from './products.js'

export async function loadInventory(token, signal) {
    const [products, categories] = await Promise.all([
        listProducts(token, signal),
        listCategories(token, signal),
    ])
    return { products, categories }
}