import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Table from 'components/new_table';
import { NumberCell, Donut } from 'components/new_table/cells';
import { titleize, numeric, round, percentage } from 'util/format';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup';

const GROUP = 'group';

const stores = {
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore, lookback, eventsScope }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/events`;

  return `${url}?lookback=${lookback}&scope=${eventsScope}&by=total_users`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.eventsScope !== props.eventsScope ||
  prevProps.lookback !== props.lookback;

export default
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class ActivityIndexComponent extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    lookback: PropTypes.number,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  getColumns() {
    const {
      scope,
      lookbackText,
      scoresStore: {
        currentScore: { id: scoreId },
      },
    } = this.props;

    const adoptionRateAcessor =
      scope === GROUP ? 'group_adoption_rate' : 'adoption_rate';
    const adoptionRateGrowthAcessor =
      scope === GROUP ? 'group_adoption_rate_growth' : 'adoption_rate_growth';

    return [
      {
        id: 'name',
        name: 'Event name',
        width: 300,
        render: ({ row: { id, name, _original } }) => (
          <Link
            title={titleize(name)}
            value={name}
            to={`/scores/${scoreId}/events/${id || _original.id}`}
          >
            {titleize(name)}
          </Link>
        ),
        accessor: (row) => row.name,
        className: 'overflow-hidden',
      },
      {
        id: 'adoption_rate',
        name: `Adoption - ${lookbackText}`,
        width: 210,
        render: ({ value }) => (
          <div style={{ marginLeft: '10px' }}>
            <NumberCell value={value ? percentage(value / 100) : 0} />
          </div>
        ),
        accessor: (row) => row[adoptionRateAcessor],
      },
      {
        id: 'adoption_rate_growth',
        name: 'Change',
        render: ({ value }) => {
          const finalValue = value ? percentage(value / 100) : 0;

          return (
            <div
              style={{
                fontWeight: 'bold',
                color: value < 0 ? '#E6455A' : '#5ec29f',
              }}
            >
              {value > 0 ? `+${finalValue}` : finalValue}
            </div>
          );
        },
        accessor: (row) => row[adoptionRateGrowthAcessor],
      },
      {
        id: 'total_users',
        name: 'Users',
        show: scope === 'users',
        render: ({ value }) => <NumberCell value={numeric(value)} />,
        accessor: (row) => row.total_users,
      },
      {
        id: `total_groups`,
        name: 'Accounts',
        show: scope === 'group',
        render: ({ value }) => <NumberCell value={numeric(value)} />,
        accessor: (row) => row.total_groups,
      },
      {
        id: 'total_events',
        name: 'Events',
        render: ({ value }) => (
          <NumberCell value={value ? numeric(value) : null} />
        ),
        accessor: (row) => row.total_events,
      },
      {
        id: 'avg_times_per_user',
        name: 'Avg times per user',
        width: 200,
        show: scope === 'users',
        render: ({ value }) => (
          <NumberCell value={value ? numeric(round(value, 1)) : null} />
        ),
        accessor: (row) => row.avg_times_per_user,
      },
      {
        id: 'avg_times_per_group',
        name: 'Avg times per account',
        width: 200,
        show: scope === 'group',
        render: ({ value }) => (
          <NumberCell value={value ? numeric(round(value, 1)) : null} />
        ),
        accessor: (row) => row.avg_times_per_group,
      },
      {
        id: 'score',
        name: 'Avg score',
        render: ({ value }) => (
          <Donut value={value ? round(value * 100, 1) : 0} />
        ),
        accessor: (row) =>
          row[`avg_${scope === 'users' ? 'user' : scope}_score`],
      },
    ];
  }

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  render() {
    const { lookup } = this.props;

    const columns = this.getColumns();
    const data = lookup ? lookup.results : [];

    if (!data.length && this.props.lookup) {
      return <h6>No results for the selected period.</h6>;
    }

    return (
      <React.Fragment>
        <Table
          fixedColumn
          columns={columns}
          data={data}
          pageSize={data.length}
          showPagination={false}
          loading={!this.props.lookup}
          defaultSorted={[
            {
              id: 'adoption_rate',
              desc: true,
            },
          ]}
        />
      </React.Fragment>
    );
  }
}
