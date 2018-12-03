import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import Heading from 'components/layout/heading';
import Overview from './components/overview';
import gql from 'graphql-tag'
import { graphql } from 'react-apollo'
import { injectStores } from 'lib/stores';
import styles from './index.scss'

const LOOKBACK_ENUM_TO_DAYS = {
  "ONE_DAY": 1,
  "SEVEN_DAYS": 7,
  "THIRTY_DAYS": 30
};

const QUERY = gql`
  query User($scoreId: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
    score(id: $scoreId) {
      id
      lookback
    }
    users(score_id: $scoreId, first: $first, after: $after, by: $by, order: $order) {
      total
      first
      after
      order
      by
      results {
        id
        tracking_id
        email
        score
        score_change
        score_last_period
        trending_indicator
        events {
          name
          count
        }
      }
    }
  }
`;

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore }) => ({
  fetchPolicy: 'cache-and-network',
  variables: {
    scoreId: scoresStore.currentScoreId,
    first: 50,
    after: 0,
    by: 'score',
    order: 'DESC'
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class Users extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    data: PropTypes.object.isRequired,
    error: PropTypes.string,
  }

  componentDidMount() {
    analytics.track('User overview viewed');
  }

  render() {
    const { error, data } = this.props

    return (
      <div>
        <Heading>
          Users
          {data.score && (
            <div className={styles.dateRange}>
              last {LOOKBACK_ENUM_TO_DAYS[data.score.lookback]} days
            </div>
          )}
        </Heading>
        <div className={styles.content}>
          <div className={styles.activeUsers}>
            <Overview error={error} {...data} />
          </div>
        </div>
      </div>
    )
  }
}
