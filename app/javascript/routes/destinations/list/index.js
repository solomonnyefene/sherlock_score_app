import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import mountBaseReactions from 'modules/connection/reactions/base'
import Destination from './destination'
import styles from './index.scss'

class Destinations extends Component {
  componentWillMount() {
    mountBaseReactions() // Loads connections by default.
  }
  render() {
    const {
      store: {
        connection: {
          allProviders,
          data: {
            connections: {
              providers: connectionProviders,
              byProvider: connectionsByProvider
            }
          }
        }
      }
    } = this.props

    // Map the providers to destination components.
    const destinations = allProviders.map(p => {
      const connection = connectionsByProvider[p.name]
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

export default Destinations
