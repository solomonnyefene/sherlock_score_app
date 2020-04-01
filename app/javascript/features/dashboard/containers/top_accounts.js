import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';
import { Company, Donut, ScoreChange } from 'components/new_table/cells';
import { round } from 'util/format';

const COLS = [
  {
    accessor: (row) => row.display_name,
    id: 'display_name',
    name: 'Account',
    render: ({ row: { _original } }) => <Company value={_original} />,
  },
  {
    accessor: (row) => row.score,
    id: 'score',
    name: 'Score',
    render: ({ value }) => <Donut value={round(value * 100, 1)} />,
    width: 125,
  },
  {
    accessor: (row) => row.score_change,
    id: 'change',
    name: 'Change',
    render: ({ value }) => <ScoreChange value={value} />,
    width: 125,
  },
];

export default class TopAccounts extends React.Component {
  render() {
    const { className, data = {} } = this.props;

    const views = [
      {
        account: true,
        columns: COLS,
        listSize: 10,
        seeAll: '?by=score&segment=all',
        segmentId: data.segments?.most_engaged_accounts,
        tab: 'Top',
        title: 'Top accounts',
        url: `by=score`,
      },
      {
        account: true,
        columns: COLS,
        listSize: 10,
        segmentId: data.segments?.new_accounts,
        tab: 'New',
        title: 'New accounts',
      },
    ];

    return <ScopedList views={views} className={className} />;
  }
}
