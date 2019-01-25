import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';

export default class RedHotAccounts extends React.Component {
  render() {
    const { className } = this.props;

    const views = [
      {
        title: 'Red hot accounts',
        tab: 'Red hot',
        columns: [],
        data: [],
        seeAll: ''
      },
      {
        title: 'Ice cold accounts',
        tab: 'Ice cold',
        columns: [],
        data: [],
        seeAll: ''
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
