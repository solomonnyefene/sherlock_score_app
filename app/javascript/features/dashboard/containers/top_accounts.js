import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import gql from 'graphql-tag';
import withApollo from 'higher_orders/with_apollo';
import TopAccounts from 'features/dashboard/components/top_accounts';
import LoadingTable from 'features/dashboard/components/loading/table';

import styles from 'features/dashboard/components/top_accounts.scss';

const stores = {
  scoresStore: 'scoresStore'
};

const QUERY = gql`
  query Dashboard($scoreId: Int!) {
    accounts(score_id: $scoreId, first: 10, order: DESC, by: "score") {
      results {
        id
        name
        score
        tracking_id
      }
    }
  }
`;

const options = ({ scoresStore }) => ({
  variables: {
    scoreId: scoresStore.currentScoreId
  }
});

const loading = () => (
  <LoadingTable rows={10} columns={2} styles={styles} />
);

@injectStores(stores)
@observer
@withApollo(QUERY, { options, loading })
class TopAccountsContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    data: PropTypes.object,
  };

  render () {
    const { data } = this.props;

    if (!data) {
      return null;
    }

    return (
      <TopAccounts accounts={data.accounts.results || []} />
    );
  }
}

export default TopAccountsContainer;

