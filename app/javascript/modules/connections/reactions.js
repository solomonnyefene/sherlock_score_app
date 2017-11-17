import { object, pluck } from 'underscore'
import store from './store'

export const FETCH_CONNECTIONS = 'connections:fetchConnections'
const fetchConnections = () => {
  fetch('/connections', {
    credentials: 'same-origin'
  })
    .then(response => response.json())
    .then(connections => {
      const state = store.get()

      // Normalize our data.
      const providers = connections.map(c => c.provider)
      const byProvider = object(pluck('provider'), connections)

      // We want to overwrite any current data in state.
      state.set('data', {
        providers,
        byProvider
      })
    })
    .catch(e => alert(e.message))
}

// Define listeners so we can overreact.
store.on(FETCH_CONNECTIONS, fetchConnections)
