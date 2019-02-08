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

export default class TopUsers extends React.Component {
  render() {
    const { className, data = {} } = this.props;

    const views = [
      {
        title: 'Top users',
        tab: 'Top',
        columns: COLS,
        data: data.top_users,
        url: `by=score`,
        segmentId: data.segments && data.segments.most_engaged,
        seeAll: 'users',
        listSize: 10,
      },
      {
        title: 'New users',
        tab: 'New',
        columns: COLS,
        data: data.new_users,
        segmentId: data.segments && data.segments.new_users,
        seeAll: 'users',
        listSize: 10,
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
