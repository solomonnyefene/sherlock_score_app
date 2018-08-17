import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup';
import TopAccounts from 'features/dashboard/components/top_accounts';
import LoadingTable from 'features/dashboard/components/loading/table';

import styles from 'features/dashboard/components/top_accounts.scss';

const stores = {
  scoresStore: 'scoresStore'
};

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/top_accounts`;
};

@injectStores(stores)
@lookup({ path })
@observer
class TopAccountsContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { lookup } = this.props;

    if (!lookup) {
      return <LoadingTable rows={10} columns={2} styles={styles} />;
    }

    return (
      <TopAccounts accounts={lookup.top_accounts || []} />
    );
  }
}

export default TopAccountsContainer;

