import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import styles from './activity_table.scss';
import Table from 'components/new_table';
import { NumberCell, Percent } from 'components/new_table/cells';
import { titleize, numeric, round } from 'util/format';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup';
import isNil from 'lodash/isNil';

const stores = {
  scoresStore: 'scoresStore'
};

const path = ({ id, scoresStore, lookback, scope }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/${scope}/${id}/events`;

  return isNil(lookback) ? url : `${url}?lookback=${lookback}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.lookback !== props.lookback)
);

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
export default class ActivityTableContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookback: PropTypes.number,
  };

  state = {
    showUnscored: false
  };

  getColumns() {
    const scoreId = this.props.scoresStore.currentScoreId;

    return [
      {
        id: 'name',
        name: 'Event',
        render: ({ row: { id, name, _original } }) => (
          <Link value={name} to={`/scores/${scoreId}/activity/${id || _original.id}`}>
            {titleize(name)}
          </Link>
        ),
        accessor: row => row.name,
      },
      {
        id: 'counts',
        name: 'Times',
        width: 180,
        render: ({ value }) => <NumberCell value={ numeric(round(value, 1)) } />,
        accessor: row => row.total_events,
      },
      {
        id: 'weight',
        name: 'Weight',
        width: 140,
        render: ({ value }) => <NumberCell value={ value ? numeric(value) : null } />,
        accessor: row => row.weight,
      },
      {
        id: 'totalWeight',
        name: 'Total Weight',
        width: 210,
        render: ({ value }) => <NumberCell value = { value ? numeric(round(value, 1)) : null } />,
        accessor: row => row.total_score,
      },
      {
        id: 'percent',
        name: '% of Total Score',
        width: 240,
        render: ({ value }) => <Percent value={ round(value * 100, 1) } />,
        accessor: row => row.percentage_of_total_score,
      }
    ];
  }

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  render () {
    const data = this.props.lookup ? this.props.lookup.results : [];

    if (!data.length && this.props.lookup) {
      return <h6>No results for the selected period.</h6>;
    }

    const filteredData = data.filter(
      event => event.total_events && (this.state.showUnscored || event.weight)
    );

    return (
      <React.Fragment>
        <Table
          columns={this.getColumns()}
          data={filteredData}
          pageSize={filteredData.length}
          showPagination={false}
          loading={!this.props.lookup}
        />
        <div className={styles.unscoredToggle}>
          <a onClick={this.toggleShowUnscored}>
            {`${this.state.showUnscored ? 'Hide' : 'Show'} unscored events`}
          </a>
        </div>
      </React.Fragment>
    );
  }
}
