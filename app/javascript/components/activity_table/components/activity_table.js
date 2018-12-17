import React from 'react';
import { Link } from 'react-router-dom';
import map from 'lodash/map';
import find from 'lodash/find';
import remove from 'lodash/remove';
import filter from 'lodash/filter';

import ComparisonBase from 'components/activity_table/containers/comparison_base';
import Select from 'components/km_select';
import Table from 'components/new_table';
import { NumberCell, RateCompare } from 'components/new_table/cells';
import { round } from 'util/format';
import { titleize } from 'util/format';
import styles from './activity_table.scss';

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Ever', key: -1 }
];

export default class ActivityTable extends React.Component {
  state = {
    comparisonBaseName: null,
    comparisonBase: null,
    showUnscored: false,
    lookback: 7,
  };

  mapDefaultOptions () {
    const scopeName = this.getScopeName();

    return [
      { id: 0, key: 0, name: `All ${scopeName}s` },
      { id: -1, key: -1, name: `All active ${scopeName}s` },
    ];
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

  getScopeName = () => {
    const {
      scope,
    } = this.props;

    return scope === 'group' ? 'account' : scope;
  };

  getSegmentName(segmentId) {
    const {
      segments,
    } = this.props;

    if (!segmentId) {
      return `All ${this.getScopeName()}s`;
    }

    if (segmentId === -1) {
      return `All active ${this.getScopeName()}s`;
    }

    return find(segments, { id: segmentId }).name;
  };

  getAdoptionTotal(segmentId) {
    const {
      segments,
      totalCount,
      totalActiveCount,
    } = this.props;

    if (!segmentId) {
      return totalCount;
    }

    if (segmentId === -1) {
      return totalActiveCount;
    }

    return find(segments, { id: segmentId }).count;
  }

  getAdoption(value, segmentId) {
    const total = this.getAdoptionTotal(segmentId);
    return total === 0 ? 0 : round((value / total) * 100, 0);
  }

  getAdoptionComparisonOptions() {
    const {
      segmentId,
    } = this.props;

    const options = [
      ...this.mapDefaultOptions(),
      ...this.mapSegmentOptions(),
    ];

    remove(options, { id: segmentId || 0 });

    return {
      options,
      defaultSegment: segmentId === -1 ? null : -1,
    };
  }

  getColumns() {
    const {
      comparisonBase,
      comparisonBaseName,
    } = this.state;

    const {
      scope,
      scoreId,
      segmentId,
    } = this.props;

    const {
      options,
      defaultSegment,
    } = this.getAdoptionComparisonOptions();

    const scopeName = titleize(this.getScopeName());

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
        name: `${scopeName} Adoption`,
        width: 250,
        tooltip: `Adoption = Percentage of ${scopeName}s in this segment that performed this event.`,
        render: ({ value }) => (
          <NumberCell
            value={
              value
              ? `${this.getAdoption(value, segmentId)} %`
              : null
            }
          />
        ),
        accessor: row => row[`active_${scope}s`],
      },
      {
        id: 'comparison',
        name: 'Compared to',
        sortable: false,
        header: (
          <ComparisonBase
            scope={scope}
            options={options}
            lookback={this.state.lookback}
            segmentId={defaultSegment}
            segmentName={this.getSegmentName(defaultSegment)}
            getAdoption={this.getAdoption.bind(this)}
            onComparisonBaseChange={this.handleComparisonBaseChange}
          />
        ),
        render: ({ row: { id, name, active_users, active_groups, _original } }) => {
          const eventId = id || _original.id;
          const eventName = name || _original.name;
          const activeUsers = active_users || _original.active_users;
          const activeGroups = active_groups || _original.active_groups;
          const value = scope === 'group' ? activeGroups : activeUsers;

          const adoption = this.getAdoption(value, segmentId);
          const baseAdoptionData = comparisonBase ? comparisonBase[eventId] : null;
          const baseAdoption = baseAdoptionData ? baseAdoptionData.baseAdoption : 0;

          return (
            <RateCompare
              id={eventId}
              value={adoption}
              name={titleize(eventName)}
              baseComparison={baseAdoption}
              baseComparisonName={comparisonBaseName}
              segmentName={this.getSegmentName(segmentId)}
            />
          );
        },
        accessor: row => row.id,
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

  handleComparisonBaseChange = (comparisonBaseName, comparisonBase) => {
    this.setState({
      comparisonBase,
      comparisonBaseName,
    });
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
