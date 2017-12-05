import store from 'modules/store'
import { object } from 'underscore'

const UPDATE = 'update' // App event.
const MOUNT_SCORE = 'connection/MOUNT_SCORE'
const ADD_CONFIGURATION = 'connection/ADD_CONFIGURATION'
const CANCEL_CONFIGURATION = 'connection/CANCEL_CONFIGURATION'
const SAVE_CONFIGURATION = 'connection/SAVE_CONFIGURATION'

const mount = function mount() {
  // Product context listener.
  const productState = store.get().product
  const productListener = productState.getListener()

  productListener.on(UPDATE, (state, prevState) => {
    if (state.currentProductId && state.currentProductId !== prevState.currentProductId) {
      fetchByProductId(state.currentProductId)
    }
  })

  // Exlicit listeners.
  store.on(MOUNT_SCORE, mountUIState)
  store.on(ADD_CONFIGURATION, addConfiguration)
  store.on(CANCEL_CONFIGURATION, cancelConfiguration)
  store.on(SAVE_CONFIGURATION, saveConfiguration)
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


const mountUIState = scoreId => store.get().connection.ui.configure.set(scoreId, { view: 'list', expanded: true })

const addConfiguration = function addConfiguration(scoreId, existingConfig) {
  const uiState = store.get().connection.ui.configure
  const scoreState = uiState.set(scoreId, {
    view: 'configure',
    formState: {
      step: 1,
      quantiles: [],
      channels: [],
      ...existingConfig
    }
  })
}

const cancelConfiguration = function cancelConfiguration(scoreId) {
  const uiState = store.get().connection.ui.configure
  const scoreState = uiState.set(scoreId, {
    view: 'list',
    formState: {}
  })
}

const saveConfiguration = scoreId => {
  const config = store.get().connection.ui.configure[scoreId].formState
  console.log(config)
}

export default mount
export {
  MOUNT_SCORE,
  ADD_CONFIGURATION,
  CANCEL_CONFIGURATION,
  SAVE_CONFIGURATION
}
