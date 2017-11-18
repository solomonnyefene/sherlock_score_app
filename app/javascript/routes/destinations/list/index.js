import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import withStore from 'higher_orders/with_store'
import connectionsStore from 'modules/connections/store'
import { FETCH_CONNECTIONS } from 'modules/connections/reactions'
import Destination from './destination'
import styles from './index.scss'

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

    // Map the providers to destination components.
    const destinations = allProviders.map(p => {
      const connection = connecionsByProvider[p.name]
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
