import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import orderBy from 'lodash/orderBy';

import lookup from 'decorators/simple_lookup_with_pagination';
import { injectStores } from 'lib/stores';
import AccountsTable from 'features/accounts/components/index/accounts_table';

const path = ({ scoresStore, order, by, limit, offset }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts?order=${order}&by=${by}&limit=${limit}&offset=${offset}`;
};

const shouldUpdate = (prevProps, props) => {
  return (
    prevProps.currentScore.id !== props.currentScore.id
  );
};

const defaults = () => ({
  order: 'DESC',
  by: 'score',
  limit: 50,
  offset: 0
});

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate, defaults })
@observer
class AccountsTableContainer extends React.Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
    history: PropTypes.object.isRequired,
    limit: PropTypes.number,
    offset: PropTypes.number,
    order: PropTypes.string,
    by: PropTypes.string,
    handleSort: PropTypes.func.isRequired,
    handleOffset: PropTypes.func.isRequired
  };

  render () {
    const { lookup, handleSort, handleOffset, by, order, offset } = this.props;

    let data = [];
    let currentPage = 1;
    let total = 0;
    let totalPages = 1;
    let perPage = 50;

    if (lookup) {
      data = lookup.results;
      total = lookup.total;
      perPage = lookup.limit;
      currentPage = Math.floor(offset / perPage) + 1;
      totalPages = Math.ceil(total / perPage);
    }

    const sortedData = orderBy(data, by, order.toLowerCase());

    return (
      <AccountsTable
        accounts={sortedData}
        isLoading={!lookup}
        total={total}
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
        handleSort={handleSort}
        handleOffset={handleOffset}
      />
    );
  }
}

export default AccountsTableContainer;
