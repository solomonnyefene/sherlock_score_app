import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import getScore from 'components/decorators/get_score'
import Destination from './destination'
import allProviders from '../providers'
import styles from './index.scss'
import { zipObject, pick, difference, groupBy, uniq } from 'lodash'
import Notification from 'components/notification'
import qs from 'qs'
import { graphql } from 'react-apollo'
import gql from 'graphql-tag'

const ERROR_MESSAGES = {
  invalid_permissions: 'You have insufficient permissions. An admin of your destination needs to integrate Sherlock.',
  invalid_plan: 'You can only connect to Segment with your plan.'
}
const QUERY = gql`
query Destinations {
  viewer {
    accounts {
      products {
        id
        scores {
          id
          name
        }
      }
    }
  }
}
`

@graphql(QUERY, { options: { fetchPolicy: 'cache-and-network' } })
class Destinations extends Component {
  state = {
    authorizationsByIntegration: []
  }

  fetchAuthorizations = () => {
    const { data } = this.props

    fetch(`/products/${ data.viewer.accounts[0].products[0].id }/connection_authorizations`, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(connection_authorizations => {
        // Normalize our data.
        const integrations = connection_authorizations.map(c => c.integration)
        const authorizationsByIntegration = zipObject(integrations, connection_authorizations)

        this.setState({
          authorizationsByIntegration
        })
      })
      .catch(e => alert(e.message))
  }

  componentDidUpdate(prevProps) {
    if(prevProps.data.networkStatus !== this.props.data.networkStatus) {
      this.fetchAuthorizations()
    }
  }

  render() {
    const { authorizationsByIntegration } = this.state
    const {
      location: { search }
    } = this.props

    // Ya'll got errors?
    const queryParams = qs.parse(search.substring(1))
    const error = queryParams.error

    // Map the providers to destination components.
    const destinations = allProviders.map(p => {
      const authorization = authorizationsByIntegration[p.name] || {}
      return <Destination provider={p} authorization={authorization} />
    })

    return (
      <div>
        <Heading>Destinations</Heading>
        { error && <Notification.Failure className={styles.error} message={ERROR_MESSAGES[error]} /> }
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
