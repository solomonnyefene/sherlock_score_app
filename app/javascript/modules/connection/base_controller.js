import store from 'modules/store'
import { object } from 'underscore'

const UPDATE = 'update'
export const FETCH_CONNECTIONS = 'connection:fetchByProductId'

let instance = null

class BaseConnectionController {
  constructor() {
    if (!instance) {
      instance = this
    }

    this.setupReactions()

    return instance
  }

  setupReactions() {
    const productState = store.get().product
    const productListener = productState.getListener()

    productListener.on(UPDATE, (state, prevState) => {
      if (state.currentProductId && state.currentProductId !== prevState.currentProductId) {
        this.fetchByProductId(state.currentProductId)
      }
    })

  }

  fetchByProductId(productId) {
    const url = `/products/${ productId }/connections`
    fetch(url, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(connections => {
        const state = store.get().connection

        // Normalize our data.
        const providers = connections.map(c => c.provider)
        const byProvider = object(providers, connections)

        // We want to overwrite any current data in state.
        state.set('data', {
          providers,
          byProvider
        })
      })
      .catch(e => alert(e.message))
  }
}

export default BaseConnectionController
