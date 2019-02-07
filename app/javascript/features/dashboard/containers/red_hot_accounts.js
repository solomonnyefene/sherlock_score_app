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

export default class RedHotAccounts extends React.Component {
  render() {
    const { className, data = {} } = this.props;

    const views = [
      {
        title: 'Red hot accounts',
        tab: 'Red hot',
        columns: COLS,
        data: data.red_hot_accounts,
        segmentId: data.segments && data.segments.red_hot_accounts,
        account: true,
        seeAll: 'accounts'
      },
      {
        title: 'Ice cold accounts',
        tab: 'Ice cold',
        columns: COLS,
        data: data.ice_cold_accounts,
        segmentId: data.segments && data.segments.ice_cold_accounts,
        account: true,
        seeAll: 'accounts'
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
