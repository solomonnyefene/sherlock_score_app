import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import filter from 'lodash/filter';
import replace from 'lodash/replace';
import startsWith from 'lodash/startsWith';

import { date } from 'util/format';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup_with_pagination';
import AccountsTable from 'features/accounts/components/index/accounts_table';

const path = ({ scoresStore, order, by = 'score', limit, offset, segment }) => {
  const scoreId = scoresStore.currentScoreId;
  const selectedTraits = JSON.parse(localStorage.getItem('account_traits')) || [];
  if(selectedTraits.indexOf(by) === -1){
    by = 'score';
  }
  
  let url = `/app/scores/${scoreId}/accounts?order=${order}&by=${by}&limit=${limit}&offset=${offset}`;

  if (!isNil(segment)) {
    url += `&segment=${segment}`;
  }

  let cols = JSON.parse(localStorage.getItem('account_traits'));

  if (isNil(cols)) {
    cols = ['name', 'score', 'score_change', 'activation_rate', 'active_users', 'total_users', 'active_user_percentage'];
  }

  const traits = cols.reduce((finalString, currentCol) => (
    startsWith(currentCol, 'group_trait_')
    ? `${finalString}&traits[]=${currentCol.split('group_trait_')[1]}`
    : `${finalString}&column[]=${currentCol}`
  ), '');

  url += traits;

  return url;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id) ||
  (prevProps.segment !== props.segment)
);

const defaults = () => ({
  order: 'DESC',
  by: 'score',
  limit: 50,
  offset: 0
});

const stores = {
  traitsStore: 'traitsStore',
  scoresStore: 'scoresStore',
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

  constructor (props) {
    super(props);

    props.registerResetPaginationFn(() => props.handleOffset(0));
  }

  componentDidMount () {
    this.props.traitsStore.traits.loadTraits();
  }

  getCustomTraits = () => {
    const {
      traitsStore: {
        traits: { items },
      },
    } = this.props;

    const traits = filter(items, trait => {
      const {
        name,
        scope,
      } = trait;

      return scope === 'group'
        && name !== 'group id'
        && name !== 'tracking id'
        && !startsWith(name, 'sherlock_');
    });

    const shownCols = JSON.parse(localStorage.getItem('account_traits'));

    return map(traits, trait => {
      const {
        id,
        name,
      } = trait;

      const row_id = `group_trait_${id}`;
      const width = name.length > 10 ? 180 : 130;

      return {
        width,
        id: row_id,
        name: name,
        type: 'normal',
        show: shownCols && shownCols.indexOf(row_id) !== -1,
        group: 'custom',
        accessor: row => row[row_id],
        render: ({ row }) => {
          const data = row[row_id];
          return name === 'created_at' ? date(data, 'L') : data;
        },
      };
    });
  };

  saveColumns = cols => {
    const columns = map(filter(cols, col => {
      return col.show;
    }), col => col.id);

    localStorage.setItem('account_traits', JSON.stringify(columns));
  }

  onChangeColumnSelection = cols => {
    const columns = filter(cols, col => {
      return col.show && startsWith(col.id, 'group_trait_');
    });

    this.saveColumns(cols);
    this.props.reload();
  };

  exportTable = columns => {
    const scoreId = this.props.scoresStore.currentScoreId;

    const queryStr = columns.reduce((finalString, currentCol) => (
      startsWith(currentCol.id, 'group_trait_')
      ? `${finalString}&traits[]=${currentCol.id.split('group_trait_')[1]}`
      : `${finalString}&column[]=${currentCol.id}`
    ), '');

    window.location.href = `/app/scores/${scoreId}/accounts.csv?${queryStr}`;
  }

  render () {
    const {
      lookup,
      offset,
      handleSort,
      handleOffset,
      scoresStore: {
        currentScore: {
          lookback,
        },
      },
      traitsStore,
    } = this.props;

    if (traitsStore.traits.syncing) {
      return null;
    }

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

    return (
      <AccountsTable
        accounts={data}
        lookback={lookback}
        isLoading={!lookup}
        total={total}
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
        handleSort={handleSort}
        handleOffset={handleOffset}
        customTraits={this.getCustomTraits()}
        onChangeColumnSelection={this.onChangeColumnSelection}
        exportTable={this.exportTable}
      />
    );
  }
}

export default AccountsTableContainer;
