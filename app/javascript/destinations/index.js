import React, { Component } from 'react'
import styles from './index.scss'
import integrations from './providers'

import Heading from 'components/layout/heading'
import Button from 'components/button'
import withStore from 'higher_orders/with_store'
import Destination from './components/destination'

import connectionsStore from 'modules/connections/store'
import { FETCH_CONNECTIONS } from 'modules/connections/reactions'

class Destinations extends Component {
  componentDidMount() {
    connectionsStore.emit(FETCH_CONNECTIONS)
  }
  render() {
    const {
      connectionsStoreData: {
        allProviders,
        data: {
          providers: connectionProviders,
          byProvider: connecionsByProvider
        }
      }
    } = this.props

    // Map the integrations to destination components.
    const destinations = allProviders.map(p => {
      const connection = connecionsByProvider[p.name] // Corresponding record?
      return <Destination provider={p} connection={connection} />
    })

    return (
      <div>
        <Heading>Destinations</Heading>
        <div className={ styles.content }>
          <div className={ styles.destinations }>
            { destinations }
          </div>
        </div>
      </div>
    )
  }
}

export default withStore({ connectionsStore })(Destinations)
