import allProviders from './providers'

/**
 * The connection state only holds records for the current product.
 */
const INITIAL_STATE = {
  allProviders, // All possible connections
  data: { // Normalized connections for said product
    providers: [],
    byProvider: {}
  },
  fetching: false,
  error: null
}

export default INITIAL_STATE
