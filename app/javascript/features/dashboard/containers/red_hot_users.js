import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';
import { Identity, Donut, ScoreChange } from 'components/new_table/cells';
import { round } from 'util/format';

const COLS = [
  {
    id: 'name',
    name: 'User',
    render: ({row: { _original }}) => (
      <Identity value={_original} />
    ),
    accessor: row => row.email,
  },
  {
    id: 'change',
    name: 'Change',
    width: 125,
    render: ({ value }) => <ScoreChange value={value} />,
    accessor: row => row.score_change,
  },
  {
    id: 'score',
    name: 'Score',
    width: 125,
    render: ({ value }) => <Donut value={round(value * 100, 1)} />,
    accessor: row => row.score,
  },
];

export default class RedHotUsers extends React.Component {
  render() {
    const { className, data = {} } = this.props;

    const views = [
      {
        title: 'Red hot users',
        tab: 'Red hot',
        columns: COLS,
        data: data.red_hot_users,
        segmentId: data.segments && data.segments.red_hot,
        seeAll: 'users'
      },
      {
        title: 'Ice cold users',
        tab: 'Ice cold',
        columns: COLS,
        data: data.ice_cold_users,
        segmentId: data.segments && data.segments.ice_cold,
        seeAll: 'users'
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
