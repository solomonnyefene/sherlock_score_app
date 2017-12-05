import allProviders from './providers'

/**
 * The connection state only holds records for the current product.
 */
const INITIAL_STATE = {
  allProviders, // All possible connections
  data: { // Normalized connections for said product
    slackChannels: {
      fetching: false,
      error: null,
      productIds: [],
      byProductId: {}
    },
    connections: {
      fetching: false,
      error: null,
      providers: [],
      byProvider: {}
    },
    monitoredSegments: {
      fetching: false,
      error: null,
      scoreIds: [],
      byScoreId: {}
    }
  },
  ui: {
    configure: {}
  }
}

export default INITIAL_STATE
