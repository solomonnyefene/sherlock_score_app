import React, { Component } from 'react'
import Toggle from 'react-toggle'
import styles from './index.scss'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import Notification from 'components/notification'
import MaterialIcon from 'material-icons-react'
import getScore from 'components/decorators/get_score'
import qs from 'qs'
import Score from './score'
import Slack from './slack'
import allProviders from '../providers'
import { isEmpty } from 'lodash'

const providerComponents = {
  slack: Slack
}

@getScore({ loader: 'Loading score...' })
class ConfigureDestination extends Component {
  state = {
    connection: {}
  }

  componentWillMount() {
    const {
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    if (!providerComponents[providerParam]) {
      console.warn(`Missing configuration components for provider: ${ providerParam }`)
    }

    this.fetchConnection()
  }

  fetchConnection = () => {
    const {
      score,
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    fetch(`/products/${ score.get('product_id') }/connections/${ providerParam }`, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(connection => this.setState({ connection }))
  }

  parseQueryParams(searchString) {
    const params = qs.parse(searchString.substring(1))
    return params
  }

  render() {
    const { connection: { configs = [], ...connection } } = this.state
    const {
      score,
      location: { search },
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    if (isEmpty(connection)) {
      return null
    }

    const provider = allProviders.find(i => i.name === providerParam)

    // Handle the success query param. This is set after a user first
    // connects a destination. This logic should be moved to the connection
    // connection controller?
    let showSuccess = false
    const queryParams = this.parseQueryParams(search)
    if (queryParams.success) {
      showSuccess = true
    }

    // NOTE The "array" of scores
    const scores = [score].map(score => {
      const providerConfig = configs.find(c => c.score_id = score.id) || {}
      return <Score refetch={this.fetchConnection} ProviderComponents={providerComponents[providerParam]} scoreId={score.id} connection={connection} active={providerConfig.active} configId={providerConfig.id} config={ providerConfig.config } />
    })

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
