import React, { Component } from 'react'
import classNames from 'classnames'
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
import allProviders from '../providers'
import { isEmpty } from 'lodash'
import Salesforce from './salesforce'

@getScore({ loader: 'Loading score...' })
class ConfigureDestination extends Component {
  state = {
    authorization: null,
    connections: []
  }

  componentWillMount() {
    this.fetchAuthorizationWithConnections()
  }

  fetchAuthorizationWithConnections = () => {
    const {
      score,
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    fetch(`/products/${ score.get('product_id') }/connection_authorizations/${ providerParam }`, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(authorization => {
        this.setState({ authorization, connections: authorization.connections })
      })
  }

  parseQueryParams(searchString) {
    const params = qs.parse(searchString.substring(1))
    return params
  }

  render() {
    const { authorization, connections } = this.state
    const {
      score,
      location: { search },
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    if (!authorization) {
      return 'Loading'
    }

    const provider = allProviders.find(i => i.name === providerParam)
    const isSF = provider.name === 'salesforce'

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
      const connection = connections.find(c => c.score_id = score.id)
      return <Score
                refetch={this.fetchAuthorizationWithConnections}
                authorization={authorization}
                connection={connection}
                provider={provider}
                score={score} />
    })

    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / { provider.readableName }</Heading>
        { showSuccess && <Notification.Success className={styles.success} message={`Congratulations! You are now connected with ${ provider.readableName }!`} /> }
        <div className={ styles.content }>
          <div className={ classNames(styles.card, { [styles.hasSidebar]: isSF }) }>
            <h1 className={ styles.title }>Configure { provider.readableName }</h1>
            <span className={ styles.description }>
              Please configure each score profile you'd like to sync.
            </span>
            { scores }
          </div>
          { isSF && <Salesforce refetch={this.fetchAuthorizationWithConnections} {...this.props} {...this.state} /> }
        </div>
      </div>
    )
  }
}

export default ConfigureDestination
