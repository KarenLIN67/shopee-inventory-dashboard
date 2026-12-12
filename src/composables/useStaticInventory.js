import products from '../mock/products.json'

export function isLowStock (stock) {
  return stock <= 5
}

export function useStaticInventory () {
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0)
  const lowStockCount = products.filter(product => isLowStock(product.stock)).length

  return { products, totalStock, lowStockCount }
}