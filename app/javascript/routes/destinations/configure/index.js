import React, { Component } from 'react'
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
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
import { graphql } from 'react-apollo'
import gql from 'graphql-tag'
import { injectStores } from 'lib/stores'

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

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
@graphql(QUERY, { options: { fetchPolicy: 'cache-and-network' } })
export default class ConfigureDestination extends Component {
  state = {
    authorization: null,
    connections: []
  };

  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  constructor(props) {
    super(props);

    const queryParams = this.parseQueryParams(props.location.search)
    if (queryParams.success) {
      const providerParam = props.match.params.provider
      const provider = allProviders.find(i => i.name === providerParam)

      analytics.track('Destination integrated', {
        'Destination name': provider.readableName
      });
    }
  }

  componentDidUpdate(prevProps) {
    if(prevProps.data.networkStatus !== this.props.data.networkStatus) {
      this.fetchAuthorizationWithConnections()
    }
  }

  fetchAuthorizationWithConnections = () => {
    const {
      data,
      match: {
        params: { provider: providerParam }
      }
    } = this.props

    fetch(`/products/${ data.viewer.accounts[0].products[0].id }/connection_authorizations/${ providerParam }`, {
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
      data,
      location: { search },
      match: {
        params: { provider: providerParam }
      },
      scoresStore
    } = this.props

    switch (data.networkStatus) {
      case 1:
        return 'Loading...'
      case 8:
        console.error('[Dashboard] ', data.error)
        alert(data.error.message)
    }
    if (!authorization) {
      return 'Loading...'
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
    const scores = data.viewer.accounts[0].products[0].scores.map(score => {
      const connection = connections.find(c => c.score_id === score.id)
      return <Score
                data={data}
                refetch={this.fetchAuthorizationWithConnections}
                authorization={authorization}
                connection={connection}
                provider={provider}
                productId={data.viewer.accounts[0].products[0].id}
                score={score} />
    })

    return (
      <div>
        <Heading><Link to={`/scores/${scoresStore.currentScoreId}/destinations`}>Destinations</Link> / { provider.readableName }</Heading>
        { showSuccess && <Notification.Success className={styles.success} message={`Congratulations! You are now connected with ${ provider.readableName }!`} /> }
        <div className={ styles.content }>
          <div className={ classNames(styles.card, { [styles.hasSidebar]: isSF }) }>
            <h1 className={ styles.title }>Configure { provider.readableName }</h1>
            <span className={ styles.description }>
              Please configure each score profile you'd like to sync.
            </span>
            { scores }
          </div>
          { isSF && <Salesforce score={data.viewer.accounts[0].products[0].scores[0]} product={data.viewer.accounts[0].products[0]} refetch={this.fetchAuthorizationWithConnections} {...this.props} {...this.state} /> }
        </div>
      </div>
    )
  }
}
