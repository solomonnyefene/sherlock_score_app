import React, { Component } from 'react'
import Toggle from 'react-toggle'
import styles from './index.scss'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import Notification from 'components/notification'
import MaterialIcon from 'material-icons-react'
import qs from 'qs'
import Score from './score'
import mountBaseReactions from 'modules/connection/reactions/base'

const providerComponentsLoaders = {
  slack: () => import('./slack').then(m => m.default)
}

class ConfigureDestination extends Component {
  constructor(props) {
    super(props)

    this.loadProviderComponents = this.loadProviderComponents.bind(this)

    this.state = {
      ProviderComponents: null
    }
  }
  componentWillMount() {
    mountBaseReactions()
    this.loadProviderComponents()
  }
  loadProviderComponents() {
    const {
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    const loader = providerComponentsLoaders[providerParam]
    loader()
      .then(components => this.setState({ ProviderComponents: components }))
      .catch(err => alert(err))
  }
  parseQueryParams(searchString) {
    const params = qs.parse(searchString.substring(1))
    return params
  }
  render() {
    const {
      store: {
        connection: {
          allProviders,
          data: {
            connections: {
              byProvider: connectionsByProvider
            }
          }
        }
      },
      // Router related stuff
      location: { search },
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    const provider = allProviders.find(i => i.name === providerParam)
    const connection = connectionsByProvider[provider.name]

    // Handle the success query param. This is set after a user firs
    // connects a destination. This logic should be moved to the connection
    // connection controller?
    let showSuccess = false
    const queryParams = this.parseQueryParams(search)
    if (queryParams.success) {
      showSuccess = true
    }

    // @TODO Get score IDs from state.
    const scores = [4].map(scoreId => <Score { ...this.state } {...this.props} scoreId={scoreId} connection={connection} />)

    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / { provider.readableName }</Heading>
        <div className={ styles.content }>
          { showSuccess && <Notification.Success message={`Congratulations! You are now connected with ${ provider.readableName }!`} /> }
          <div className={ styles.card }>
            <h1 className={ styles.title }>Configure { provider.readableName }</h1>
            <span className={ styles.description }>
              Please configure each score profile you'd like to sync.
            </span>
            { scores }
          </div>
        </div>
      </div>
    )
  }
}

export default ConfigureDestination
