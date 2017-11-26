import store from 'modules/store'
import { object } from 'underscore'
import { FETCH_ACCOUNTS_SUCCESS } from 'modules/account/controller'

export const FETCH_PRODUCTS = 'product:fetchProductsByAccountId'
export const FETCH_PRODUCTS_SUCCESS = 'product:fetchProductsByAccountId::success'

// Singleton, bro.
let instance = null

class ProductController {
  constructor() {
    if (!instance) {
      instance = this
    }

    this.setupReactions()

    return instance
  }

  setupReactions() {
    store.on(FETCH_ACCOUNTS_SUCCESS, accountIds => accountIds.map(id => this.fetchProductByAccountId(id)))
    store.on(FETCH_PRODUCTS, this.fetchProductByAccountId)
  }

  fetchProductByAccountId(accountId) {
    store.get().product.set('fetching', true)

    fetch('/products', { credentials: 'same-origin' })
      .then(r => r.json())
      .then(products => {
        const state = store.get().product

        // Normalize our data.
        const ids = products.map(a => a.id)
        const byId = object(ids, products)

        // New product data.
        const updates = {
          fetching: false,
          data: {
            ids,
            byId,
          }
        }

        // Set a default product if none is set.
        if (!state.currentProductId) {
          // Uhh, if no product exist we're fucked.
          updates.currentProductId = ids[0]
        }

        // Push our updates.
        const { currentProductId } = state.set(updates)
        store.emit(FETCH_PRODUCTS_SUCCESS, ids)
      })
      .catch(err => {
        const state = store.get().product
        state.set({
          error: err,
          fetching: false
        })
      })
  }
}

export default ProductController
