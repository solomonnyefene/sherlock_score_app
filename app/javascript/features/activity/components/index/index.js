import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import Table from 'components/new_table';
import { NumberCell, Donut } from 'components/new_table/cells';
import { titleize, numeric, round } from 'util/format';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup';

const stores = {
  scoresStore: 'scoresStore'
};

const path = ({ scoresStore, lookback, eventsScope }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/events`;

  return `${url}?lookback=${lookback}&scope=${eventsScope}&by=total_users`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.eventsScope !== props.eventsScope)
  || (prevProps.lookback !== props.lookback)
);

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
export default class ActivityIndexComponent extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookback: PropTypes.number,
  };

  state = {
    average_adoption_rate: 0,
    average_adoption_rate_growth: 0,
    average_group_score: 0,
    average_user_score: 0,
  };

  componentDidMount() {
    this.persistAverageData();
  }

  componentDidUpdate(prevProps) {
    const {
      eventsScope,
    } = this.props;

    if (eventsScope !== prevProps.eventsScope && eventsScope === 'scored') {
      this.persistAverageData();
    }
  }

  persistAverageData() {
    const {
      lookup: {
        average_adoption_rate,
        average_adoption_rate_growth,
        average_group_score,
        average_user_score,
      } = {},
    } = this.props;

    this.setState({
      average_adoption_rate,
      average_adoption_rate_growth,
      average_group_score,
      average_user_score,
    });
  };

  getColumns() {
    const scoreId = this.props.scoresStore.currentScoreId;

    return [
      {
        id: 'name',
        name: 'Event name',
        render: ({ row: { id, name, _original } }) => (
          <Link value={name} to={`/scores/${scoreId}/activity/${id || _original.id}`}>
            {titleize(name)}
          </Link>
        ),
        accessor: row => row.name,
      },
      {
        id: 'users',
        name: 'Total users',
        render: ({ value }) => <NumberCell value={ numeric(value) } />,
        accessor: row => row.total_users,
      },
      {
        id: 'events',
        name: 'Total events',
        render: ({ value }) => <NumberCell value={ value ? numeric(value) : null } />,
        accessor: row => row.total_events,
      },
      {
        id: 'timesPerUser',
        name: 'Avg times per user',
        render: ({ value }) => <NumberCell value = { value ? numeric(round(value, 1)) : null } />,
        accessor: row => row.avg_times_per_user,
      },
      {
        id: 'score',
        name: 'Avg score',
        render: ({ value }) => <Donut value={ round(value * 100, 1) } />,
        accessor: row => row.avg_user_score,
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

    return (
      <React.Fragment>
        <Table
          columns={this.getColumns()}
          data={data}
          pageSize={data.length}
          showPagination={false}
          loading={!this.props.lookup}
          defaultSorted={[
            {
              id: 'users',
              desc: true,
            },
          ]}
        />
      </React.Fragment>
    );
  }
}
