import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';
import { Identity, Donut, ScoreChange } from 'components/new_table/cells';
import { round } from 'util/format';

const COLS = [
  {
    id: 'name',
    name: 'User',
    render: ({ row: { _original } }) => <Identity value={_original} />,
    accessor: (row) => row.display_name_with_group,
  },
  {
    id: 'score',
    name: 'Score',
    width: 125,
    render: ({ value }) => <Donut value={round(value * 100, 1)} />,
    accessor: (row) => row.score,
  },
  {
    id: 'change',
    name: 'Change',
    width: 125,
    render: ({ value }) => <ScoreChange value={value} />,
    accessor: (row) => row.score_change,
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
        url: `by=score`,
        seeAll: '?by=score&segment=all',
        segmentId: data.segments && data.segments.most_engaged,
        listSize: 10,
      },
      {
        title: 'New users',
        tab: 'New',
        columns: COLS,
        segmentId: data.segments && data.segments.new_users,
        listSize: 10,
      },
    ];

    return <ScopedList views={views} className={className} />;
  }
}
