import store from 'modules/store'
import { object, pick, difference, groupBy, uniq } from 'underscore'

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

  // Connection context listener.
  const connectionDataState = store.get().connection.data
  const connectionDataListener = connectionDataState.getListener()

  connectionDataListener.on(UPDATE, (state, prevState) => {
    const prevProviders = prevState.connections.providers.toJS()
    const providers = state.connections.providers.toJS()

    if (prevProviders.length !== providers.length) {
      const newProviders = difference(providers, prevProviders)
      const newConnections = newProviders.map(p => state.connections.byProvider[p])
      const fetches = newConnections.map(c => fetchMonitoredSegmentsByConnectionId(c.id))
    }
  })


  // Exlicit listeners.
  store.on(MOUNT_SCORE, mountUIState)
  store.on(ADD_CONFIGURATION, addConfiguration)
  store.on(CANCEL_CONFIGURATION, cancelConfiguration)
  store.on(SAVE_CONFIGURATION, saveConfiguration)

  // Auto-fetch connections + monitored_segments.
  if (productState.currentProductId) {
    fetchByProductId(productState.currentProductId)
  }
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

const fetchMonitoredSegmentsByConnectionId = connectionId => {
  store.get().connection.data.monitoredSegments.set('fetching', true)
  fetch(`/connections/${ connectionId }/monitored_segments`, {
    credentials: 'same-origin'
  })
    .then(response => response.json())
    .then(({ success, data: { monitoredSegments } }) => {
      const state = store.get().connection.data

      // Normalize our data.
      const scoreIds = uniq(monitoredSegments.map(ms => ms.score_id))
      const byScoreId = groupBy(monitoredSegments, 'score_id')

      // We want to overwrite any current data in state.
      state.set('monitoredSegments', {
        scoreIds,
        byScoreId,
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
      quantile: null,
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

const saveConfiguration = ({ scoreId, connectionId }) => {
  const currentProductId = store.get().product.currentProductId
  const formState = store.get().connection.ui.configure[scoreId].formState
  const config = formState.set('isSaving', true)
  const body = JSON.stringify({
    id: config.id,
    score_id: scoreId,
    segment_type: 'quantile',
    segment: config.quantile,
    config: config.channels
  })
  const request = config.id
    ? fetch( `/monitored_segments/${ config.id }`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body })
    : fetch( `/connections/${ connectionId }/monitored_segments`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body })

  request
    .then(r => r.json())
    .then(({ success, error, data: { monitoredSegment } }) => {
      if (error) {
        throw new Error(error)
      }

      // Update stale data.
      // @TODO Update stale index.
      const staleMS = store.get().connection.data.monitoredSegments.byScoreId
      const updatedMS = staleMS.set(monitoredSegment.score_id, monitoredSegment)

      // Show the list now.
      // @TODO Better working indicator.
      const staleScoreState = store.get().connection.ui.configure[scoreId]
      const updatedScoreState = staleScoreState.set({
        view: 'list',
        formState: {}
      })
    })
    .catch(err => {
      console.error(err)
      alert(err.message)
    })
}

export default mount
export {
  MOUNT_SCORE,
  ADD_CONFIGURATION,
  CANCEL_CONFIGURATION,
  SAVE_CONFIGURATION
}
