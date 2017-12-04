import store from 'modules/store'
import { object } from 'underscore'

const UPDATE = 'update'

const mount = function mount() {
  // Product context listener.
  const productState = store.get().product
  const productListener = productState.getListener()

  productListener.on(UPDATE, (state, prevState) => {
    if (state.currentProductId && state.currentProductId !== prevState.currentProductId) {
      fetchByProductId(state.currentProductId)
    }
  })
}

const fetchByProductId = function fetchByProductId(productId) {
  store.get().connection.data.connections.set('fetching', true)
  fetch(`/products/${ productId }/connections`, {
    credentials: 'same-origin'
  })
    .then(response => response.json())
    .then(connections => {
      const state = store.get().connection.data

      // Normalize our data.
      const providers = connections.map(c => c.provider)
      const byProvider = object(providers, connections)

      // We want to overwrite any current data in state.
      state.set('connections', {
        providers,
        byProvider,
        fetching: false,
      })
    })
    .catch(e => alert(e.message))
}

export default mount
