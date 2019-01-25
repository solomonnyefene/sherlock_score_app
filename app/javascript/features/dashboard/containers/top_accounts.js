import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';

export default class TopAccounts extends React.Component {
  render() {
    const { className } = this.props;

    const views = [
      {
        title: 'Top accounts',
        tab: 'Top',
        columns: [],
        data: [],
        seeAll: ''
      },
      {
        title: 'New accounts',
        tab: 'New',
        columns: [],
        data: [],
        seeAll: ''
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
