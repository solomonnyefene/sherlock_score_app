import React from 'react';
import { Link } from 'react-router-dom';
import map from 'lodash/map';
import sumBy from 'lodash/sumBy';
import remove from 'lodash/remove';
import filter from 'lodash/filter';

import ComparisonBase from 'features/accounts/containers/index/comparison_base';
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

  mapSegmentOptions () {
    const {
      segments,
    } = this.props;

    return map(segments, ({ id, name }) => {
      return {
        id,
        name,
        key: id,
      };
    });
  };

  getAdoptionTotal(segmentId) {
    const {
      segment,
      totalGroups,
      totalActiveGroups,
    } = this.props;

    if (!segmentId) {
      return totalGroups;
    }

    if (segmentId === -1) {
      return totalActiveGroups;
    }

    return segment.count;
  }

  getAdoption(value, segmentId) {
    const total = this.getAdoptionTotal(segmentId);
    return round((round(value, 0) / total) * 100, 0);
  }

  getAdoptionComparisonOptions() {
    const {
      segmentId,
    } = this.props;

    const defaultOptions = [
      {
        id: 0,
        key: 0,
        name: 'All accounts',
      },
      {
        id: -1,
        key: -1,
        name: 'All active accounts',
      },
    ];

    const options = [
      ...defaultOptions,
      ...this.mapSegmentOptions(),
    ];

    remove(options, { id: segmentId || 0 });

    return options;
  }

  getColumns() {
    const activityBreakdown = this.props.events;
    const {
      scoreId,
      segmentId,
    } = this.props;
    const comparisonOptions = this.getAdoptionComparisonOptions();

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
        accessor: row => row.name,
      },
      {
        id: 'adoption',
        name: 'Adoption',
        width: 150,
        render: ({ value }) => (
          <NumberCell
            value={
              value
              ? `${this.getAdoption(value, segmentId)} %`
              : null
            }
          />
        ),
        accessor: row => row.active_groups,
      },
      {
        id: 'comparison',
        name: 'Compared to',
        sortable: false,
        header: (
          <ComparisonBase
            scope="group"
            options={comparisonOptions}
            lookback={this.state.lookback}
            segmentId={comparisonOptions[0].id}
            getAdoption={this.getAdoption.bind(this)}
          />
        ),
        render: ({ value }) => (
          <Percent
            value={
              (overallScore && value)
              ? round(value / overallScore * 100, 0)
              : 0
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
            defaultSorted={[
              {
                id: 'adoption',
                desc: true,
              },
            ]}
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
