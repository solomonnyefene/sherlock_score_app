import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import filter from 'lodash/filter';
import replace from 'lodash/replace';
import startsWith from 'lodash/startsWith';
import { v4 as uuid } from 'uuid';
import ReactTooltip from 'react-tooltip';

import { date } from 'util/format';
import { track } from 'util/track';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup_with_pagination';
import AccountsTable from 'features/accounts/components/index/accounts_table';

const defaultColumns = [
  'name',
  'score',
  'score_change',
  'activation_rate',
  'active_users',
  'total_users',
  'active_user_percentage',
  'raw_score',
];

const path = ({
  scoresStore,
  order,
  by = 'score',
  limit,
  offset,
  segment,
  columns,
  format,
}) => {
  let url = `/app/scores/${scoresStore.currentScoreId}/accounts`;
  url += format ? `.${format}` : '';

  columns =
    columns ||
    JSON.parse(localStorage.getItem('account_traits')) ||
    defaultColumns;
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
    if (startsWith(column, 'group_trait_')) {
      query.push(`traits[]=${column.split('group_trait_')[1]}`);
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
  prevProps.segment !== props.segment;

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
    handleOffset: PropTypes.func.isRequired,
  };

  constructor(props) {
    super(props);

    props.registerResetPaginationFn(() => props.handleOffset(0));
  }

  componentDidMount() {
    this.props.traitsStore.traits.loadTraits();
  }

  getCustomTraits = () => {
    const items =
      this.props.traitsStore &&
      this.props.traitsStore.traits &&
      this.props.traitsStore.traits.items;

    if (!items || !items.length) {
      return [];
    }
    const traits = filter(items, (trait) => {
      const { name, scope } = trait;

      return (
        scope === 'group' &&
        name !== 'group id' &&
        name !== 'tracking id' &&
        !startsWith(name, 'sherlock_')
      );
    });

    const shownCols = JSON.parse(localStorage.getItem('account_traits'));
    return map(traits, (trait) => {
      const { id, name } = trait;

      const row_id = `group_trait_${id}`;
      const width = name.length > 10 ? 180 : 130;

      return {
        width,
        id: row_id,
        name: name,
        type: 'normal',
        show: shownCols && shownCols.indexOf(row_id) !== -1,
        group: 'custom',
        accessor: (row) => row[row_id],
        render: ({ row }) => {
          const data = row && row[row_id];
          return <span>
                   <span data-tip data-for={`tooltip-${row_id}`} >
                    {data ? (name === 'created_at' ? date(data, 'L') : data) : null}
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

    localStorage.setItem('account_traits', JSON.stringify(columns));
  };

  onChangeColumnSelection = (cols, selectedCol) => {
    const columns = filter(cols, (col) => {
      return col.show && startsWith(col.id, 'group_trait_');
    });

    if (!selectedCol.show) {
      track('Column selected - account');
    }

    this.saveColumns(cols);
    this.props.reload();
  };

  exportTable = (columns, currentOnly) => {
    const { scoresStore, segment, account } = this.props;

    track('Data export - account', {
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
