import store from 'modules/store'

const FETCH_BY_CONTEXT = 'connections/FETCH_BY_CONTEXT'

const mount = function mount() {
  store.on(FETCH_BY_CONTEXT, fetchConnectionsByContext)
}

const fetchConnectionsByContext = function fetchConnectionsByContext() {
  const currentProductId = store.get().product.currentProductId
  fetch(`product/${currentProductId}/connections`, {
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

export default mount
export {
  FETCH_BY_CONTEXT
}
