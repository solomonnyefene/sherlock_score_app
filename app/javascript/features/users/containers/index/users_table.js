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
import UsersTable from 'features/users/components/index/users_table';

const path = ({ scoresStore, order, by = 'score', limit, offset, segment, account }) => {
  let url = `/app/scores/${scoresStore.currentScoreId}/`;
  url += account ? `accounts/${account}/users` : 'users';
  url += segment ? `?segment=${segment}&` : '?';
  const selectedTraits = JSON.parse(localStorage.getItem('user_traits')) || [];
  if(selectedTraits.indexOf(by) === -1) {
    by = 'score';
  }
  
  url += `order=${order}&by=${by}&limit=${limit}&offset=${offset}`;

  let cols = JSON.parse(localStorage.getItem('user_traits'));

  if (isNil(cols)) {
    cols = ['display_name', 'score', 'score_change', 'activation_rate', 'first_seen', 'last_seen'];
  }

  const traits = cols.reduce((finalString, currentCol) => (
    startsWith(currentCol, 'user_trait_')
    ? `${finalString}&traits[]=${currentCol.split('user_trait_')[1]}`
    : `${finalString}&column[]=${currentCol}`
  ), '');

  url += traits;

  return url;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id) ||
  (prevProps.segment !== props.segment) ||
  (prevProps.account !== props.account)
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
class UsersTableContainer extends React.Component {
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

      return scope === 'user'
        && name !== 'group id'
        && name !== 'tracking id'
        && !startsWith(name, 'sherlock_');
    });

    const shownCols = JSON.parse(localStorage.getItem('user_traits'));

    return map(traits, trait => {
      const {
        id,
        name,
      } = trait;

      const row_id = `user_trait_${id}`;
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

    localStorage.setItem('user_traits', JSON.stringify(columns));
  }

  onChangeColumnSelection = cols => {
    const columns = filter(cols, col => {
      return col.show && startsWith(col.id, 'user_trait_');
    });

    this.saveColumns(cols);
    this.props.reload();
  };

  exportTable = columns => {
    const scoreId = this.props.scoresStore.currentScoreId;

    const queryStr = columns.reduce((finalString, currentCol) => (
      startsWith(currentCol.id, 'user_trait_')
      ? `${finalString}&traits[]=${currentCol.id.split('user_trait_')[1]}`
      : `${finalString}&column[]=${currentCol.id}`
    ), '');

    window.location.href = `/app/scores/${scoreId}/users.csv?${queryStr}`;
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
      <UsersTable
        users={data}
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

export default UsersTableContainer;
