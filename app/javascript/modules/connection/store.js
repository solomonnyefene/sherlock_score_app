import Freezer from 'freezer-js'
import allProviders from './providers'

const STORE_NAME = 'connections'
const INITIAL_STATE = {
  allProviders, // All possible connections
  data: { // Normalized connections for said product
    providers: [],
    byProvider: {}
  },
  fetching: false,
  error: null
}

const stateYourState = () => {
  // Load any persisted state.
  const persistedState = localStorage.getItem(STORE_NAME)
  return persistedState || INITIAL_STATE
}

const store = new Freezer(stateYourState())

export default store
