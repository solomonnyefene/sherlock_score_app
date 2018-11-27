import React from 'react';
import { Link } from 'react-router-dom';
import sumBy from 'lodash/sumBy';
import filter from 'lodash/filter';

import Select from 'components/km_select';
import Table from 'components/new_table';
import { NumberCell, Percent } from 'components/new_table/cells';
import { round, numeric } from 'util/format';
import { titleize } from 'util/format';
import styles from './activity_table.scss';

const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Ever', key: 0 }
];

export default class ActivityTable extends React.Component {
  state = {
    showUnscored: false,
    lookback: 7
  };

  getColumns() {
    const activityBreakdown = this.props.events;
    const scoreId = this.props.scoreId;
    
    // TODO this is an incorrect number when we add pagination controls
    // because totalScore won't neessarily have every scored events like it does currently 
    const overallScore = sumBy(activityBreakdown, 'total_score');

    return [
      {
        id: 'name',
        name: 'Event',
        render: ({ row: { id, name, _original } }) => (
          <Link value={name} to={`/scores/${scoreId}/activity/${id || _original.id}`}>
            {titleize(name)}
          </Link>
        ),
        accessor: row => row.name
      },
      {
        id: 'accounts',
        name: 'Total accounts',
        width: 130,
        render: ({ value }) => <NumberCell value={ numeric(value) } />,
        accessor: row => row.active_groups
      },
      {
        id: 'times',
        name: 'Total events',
        width: 120,
        render: ({ value }) => <NumberCell value={ numeric(value) } />,
        accessor: row => row.total_events
      },
      {
        id: 'perAccount',
        name: 'Per account',
        width: 150,
        render: ({ value }) => <NumberCell value={ value ? numeric(round(value, 2)) : null } />,
        accessor: row => row.avg_times_per_group
      },
      {
        id: 'percent',
        name: '% Of Total Score',
        render: ({ value }) => (
          <Percent
            value={
              overallScore && value
              ? round(value / overallScore * 100, 0)
              : '0%'
            }
          />
        ),
        accessor: row => row.total_score
      }
    ];
  }

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key });
    this.props.handleLookback(key);
  };

  // handleSort = ({ sortBy, sortDirection }) => {
  //   const { handleSort } = this.props;

  //   handleSort({ by: sortBy, order: sortDirection });
  // };

  // onPageChange = (page) => {
  //   this.props.handleOffset((page - 1) * this.props.perPage);
  // };

  render() {
    const { events, isLoading } = this.props;

    if (isLoading) {
      return <h6>Loading...</h6>;
    }

    const filteredData = this.state.showUnscored ? events : filter(
      events, event => event.weight
    );

    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableTitle}>
          <h5>Activity breakdown</h5>
          <div className={styles.selectContainer}>
            <Select
              options={LOOKBACK_OPTIONS}
              value={this.state.lookback}
              onChange={this.onLookbackChange}
            />
          </div>
        </div>
        <div className={styles.tableBody}>
          <Table
            data={filteredData}
            columns={this.getColumns()}
            pageSize={filteredData.length}
            showPagination={false}
          />
          <div className={styles.unscoredToggle}>
            <a onClick={this.toggleShowUnscored}>
              {`${this.state.showUnscored ? 'Hide' : 'Show'} unscored events`}
            </a>
          </div>
          {/* <div className={styles.footer}>
            <Paginator
              onPageChange={this.onPageChange}
              total={total}
              perPage={perPage}
              totalPages={totalPages}
              currentPage={currentPage}
            />
          </div> */}
        </div>
      </div>
    );
  }
}
