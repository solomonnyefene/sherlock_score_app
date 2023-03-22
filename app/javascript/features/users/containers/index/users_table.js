import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import union from 'lodash/union';
import filter from 'lodash/filter';
import startsWith from 'lodash/startsWith';

import { date } from 'util/format';
import { track } from 'util/track';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup_with_pagination';
import UsersTable from 'features/users/components/index/users_table';
import { Normal } from 'components/new_table/cells';
import { v4 as uuid } from 'uuid';
import ReactTooltip from 'react-tooltip';


const primaryColumns = [
  'display_name',
  'display_name_with_group',
  'score',
  'score_change',
];

const defaultColumns = ['activation_rate', 'first_seen', 'last_seen'];

const path = ({
  scoresStore,
  order,
  by = 'score',
  limit,
  offset,
  segment,
  account,
  columns,
  format,
}) => {
  let url = `/app/scores/${scoresStore.currentScoreId}/`;

  url += account ? `accounts/${account}/users` : 'users';
  url += format ? `.${format}` : '';

  columns = union(
    columns ||
      JSON.parse(localStorage.getItem('user_traits')) ||
      defaultColumns,
    primaryColumns
  );

  if (columns.indexOf(by) === -1) {
    by = 'score';
  }

  const query = [];
  if (segment) {
    query.push(`segment=${segment}`);
  }
  if (order) {
    query.push(`order=${order}`);
  }
  if (by) {
    query.push(`by=${by}`);
  }
  if (limit) {
    query.push(`limit=${limit}`);
  }
  if (offset) {
    query.push(`offset=${offset}`);
  }

  columns.forEach((column) => {
    if (startsWith(column, 'user_trait_')) {
      query.push(`traits[]=${column.split('user_trait_')[1]}`);
    } else {
      query.push(`column[]=${column}`);
    }
  });

  if (query.length) {
    url += `?${query.join('&')}`;
  }

  return url;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.segment !== props.segment ||
  prevProps.account !== props.account;

const defaults = () => ({
  order: 'DESC',
  by: 'score',
  limit: 50,
  offset: 0,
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
    handleOffset: PropTypes.func.isRequired,
    showGroup: PropTypes.bool,
  };

  constructor(props) {
    super(props);

    this.props.traitsStore.traits.loadTraits();
  }

  getCustomTraits = () => {
    const {
      traitsStore: {
        traits: { items },
      },
    } = this.props;

    const traits = filter(items, (trait) => {
      const { name, scope } = trait;

      return (
        scope === 'user' &&
        name !== 'group id' &&
        name !== 'tracking id' &&
        !startsWith(name, 'sherlock_')
      );
    });

    const shownCols = JSON.parse(localStorage.getItem('user_traits'));

    return map(traits, (trait) => {
      const { id, name } = trait;

      const row_id = `user_trait_${id}`;
      const width = 130 + (name.length > 10 ? 50 + (name.length - 10) * 10 : 0);

      return {
        width,
        id: row_id,
        name: name,
        type: 'normal',
        show: shownCols && shownCols.indexOf(row_id) !== -1,
        group: 'custom',
        accessor: (row) => row[row_id],
        render: ({ row }) => {
          const data = row[row_id];
          return name === 'created_at' ? (
            date(data, 'L')
          ) : (
            <Normal cellData={data} />
          );
        },

        render: ({ row }) => {
          const data =  row[row_id];
          return <span>
                    <span data-tip data-for={`tooltip-${row_id}`} >
                      {data? (name === 'created_at' ? date(data, 'L') : <Normal cellData={data} />) : '-'}
                    </span>
                  <ReactTooltip
                    id={`tooltip-${row_id}`}
                    place="left"
                    effect="solid"
                    data-event-off="mouseleave">
                      <span>{name === "created_at" ? date(data, 'L') : data}</span>
                  </ReactTooltip>
            </span>;
        },
      };
    });
  };

  saveColumns = (cols) => {
    const columns = map(
      filter(cols, (col) => {
        return col.show;
      }),
      (col) => col.id
    );

    localStorage.setItem('user_traits', JSON.stringify(columns));
  };

  onChangeColumnSelection = (cols, selectedCol) => {
    const columns = filter(cols, (col) => {
      return col.show && startsWith(col.id, 'user_trait_');
    });

    if (!selectedCol.show) {
      track('Column selected - user');
    }

    this.saveColumns(cols);
    this.props.reload();
  };

  exportTable = (columns, currentOnly) => {
    const { scoresStore, segment, account } = this.props;

    track('Data export - user', {
      'Export type': currentOnly ? 'Selected traits' : 'All traits',
    });

    window.location.href = path({
      scoresStore,
      segment,
      account,
      columns: columns.map((col) => col.id),
      format: 'csv',
    });
  };

  render() {
    const {
      lookup,
      offset,
      handleSort,
      handleOffset,
      scoresStore: {
        currentScore: { lookback },
      },
      traitsStore,
      showGroup,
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
        showGroup={showGroup}
      />
    );
  }
}

export default UsersTableContainer;
