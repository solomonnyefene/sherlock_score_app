import React, { Component } from 'react'
import styles from './connect.scss'
import integrations from './integrations'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'

export default class ConnectDestination extends Component {
  render() {
    // Get the integration ID from the url.
    const {
      match: {
        params: { integrationId }
      }
    } = this.props

    // Find the integration based on the ID.
    const integration = integrations.find(i => i.id === integrationId)

    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / { integration.name }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <h1 className={ styles.title }>Connect to { integration.name }</h1>
            <span className={ styles.description }>
              { integration.description }
            </span>
            <Button>
              Connect to { integration.name }
            </Button>
          </div>
        </div>
      </div>
    )
  }
}
