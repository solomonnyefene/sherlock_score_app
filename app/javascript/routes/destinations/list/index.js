import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import getScore from 'components/decorators/get_score'
import mountBaseReactions from 'modules/connection/reactions/base'
import Destination from './destination'
import allProviders from '../providers'
import styles from './index.scss'
import { zipObject, pick, difference, groupBy, uniq } from 'lodash'


@getScore({ loader: 'Loading score...' })
class Destinations extends Component {
  state = {
    connectionsByProvider: []
  }

  fetchConnections = () => {
    const { score } = this.props

    fetch(`/products/${ score.get('product_id') }/connections`, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(connections => {
        // Normalize our data.
        const providers = connections.map(c => c.provider)
        const connectionsByProvider = zipObject(providers, connections)

        this.setState({
          connectionsByProvider
        })
      })
      .catch(e => alert(e.message))
  }

  componentWillMount() {
    this.fetchConnections()
  }

  render() {
    const { connectionsByProvider } = this.state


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
