import React, { Component } from 'react'
import styles from './index.scss'
import integrations from 'modules/connections/providers'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'

const ALLOWED_PROVIDERS = ['segment']

class Connect extends Component {
  componentWillMount() {
    const { history, match } = this.props
    const { params: { provider } } = match

    // Redirect if this provider has no custom connect screen.
    if (ALLOWED_PROVIDERS.indexOf(provider) === -1) {
      history.replace({ pathname: '/destinations' })
    }
  }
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

export default Connect
