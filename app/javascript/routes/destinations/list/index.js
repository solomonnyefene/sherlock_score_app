import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import mountBaseReactions, { FETCH_BY_CONTEXT } from 'modules/connection/reactions/base'
import Destination from './destination'
import styles from './index.scss'

class Destinations extends Component {
  componentWillMount() {
    mountBaseReactions()
    this.props.hub.emit(FETCH_BY_CONTEXT)
  }
  render() {
    const {
      store: {
        connection: {
          allProviders,
          data: {
            connections: {
              providers: connectionProviders,
              byProvider: connecionsByProvider
            }
          }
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

export default Destinations
