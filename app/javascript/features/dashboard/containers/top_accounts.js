import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';
import { Company, Donut, ScoreChange } from 'components/new_table/cells';
import { round } from 'util/format';

const COLS = [
  {
    id: 'name',
    name: 'Company',
    render: ({row: { _original }}) => (
      <Company value={_original} />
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

export default class TopAccounts extends React.Component {
  render() {
    const { className, data = {} } = this.props;

    const views = [
      {
        title: 'Top accounts',
        tab: 'Top',
        columns: COLS,
        data: data.top_accounts,
        segmentId: data.segments && data.segments.most_engaged_accounts,
        url: `by=score`,
        account: true,
        seeAll: 'accounts',
        listSize: 10,
      },
      {
        title: 'New accounts',
        tab: 'New',
        columns: COLS,
        data: data.new_accounts,
        segmentId: data.segments && data.segments.new_accounts,
        account: true,
        seeAll: 'accounts',
        listSize: 10,
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
