import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import filter from 'lodash/filter';
import startsWith from 'lodash/startsWith';
import qs from 'qs';

import { date } from 'util/format';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup_with_pagination';
import ActivationTable from 'features/activation/components/details/activation_table';

const defaultColumns = ['name', 'score', 'activation_rate'];

const path = ({
  scoresStore,
  order,
  by = 'activation_rate',
  limit,
  offset,
  columns,
  facets,
  format,
  scope
}) => {
  let url = `/app/scores/${scoresStore.currentScoreId}/activation_detail`;
  url += format ? `.${format}` : '';

  columns =
    columns ||
    JSON.parse(localStorage.getItem('account_traits')) ||
    defaultColumns;
  if (columns.indexOf(by) === -1) {
    by = 'score';
  }

  const query = [];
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
  if (scope) {
    query.push(`scope=${scope}`);
  }
  if (facets.length > 0) {
    const _facets = {
      facets: { activation_rate: facets }
    };

    query.push(
      `${qs.stringify(_facets, { encode: false, arrayFormat: 'brackets' })}`
    );
  }

  columns.forEach(column => {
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
  prevProps.segment !== props.segment ||
  prevProps.facets.length !== props.facets.length;

const defaults = () => ({
  order: 'DESC',
  by: 'activation_rate',
  limit: 20,
  offset: 0
});

const stores = {
  traitsStore: 'traitsStore',
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate, defaults })
@observer
class ActivationTableContainer extends React.Component {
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

  constructor(props) {
    super(props);

    props.registerResetPaginationFn(() => props.handleOffset(0));
  }

  componentDidMount() {
    this.props.traitsStore.traits.loadTraits();
  }

  getCustomTraits = () => {
    const {
      traitsStore: {
        traits: { items }
      }
    } = this.props;

    const traits = filter(items, trait => {
      const { name, scope } = trait;

      return (
        scope === 'group' &&
        name !== 'group id' &&
        name !== 'tracking id' &&
        !startsWith(name, 'sherlock_')
      );
    });

    const shownCols = JSON.parse(localStorage.getItem('account_traits'));

    return map(traits, trait => {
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
        accessor: row => row[row_id],
        render: ({ row }) => {
          const data = row[row_id];
          return name === 'created_at' ? date(data, 'L') : data;
        }
      };
    });
  };

  render() {
    const {
      lookup,
      offset,
      handleSort,
      handleOffset,
      scoresStore: {
        currentScore: { lookback }
      },
      traitsStore,
      scope
    } = this.props;

    if (traitsStore.traits.syncing) {
      return null;
    }

    let data = [];
    let currentPage = 1;
    let total = 0;
    let filteredTotal = 0;
    let totalPages = 1;
    let perPage = 20;

    if (lookup) {
      data = lookup.results;
      total = lookup.total;
      filteredTotal = lookup.filtered_total
      currentPage = Math.floor(offset / perPage) + 1;
      totalPages = Math.ceil(total / perPage);
    }

    const accountPercentage = ((filteredTotal * 100) / total).toFixed(1)
    
    return (
      <ActivationTable
        accounts={data}
        scope={scope}
        accountPercentage={accountPercentage}
        lookback={lookback}
        isLoading={!lookup}
        total={filteredTotal}
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
        handleSort={handleSort}
        handleOffset={handleOffset}
        customTraits={this.getCustomTraits()}
      />
    );
  }
}

export default ActivationTableContainer;
