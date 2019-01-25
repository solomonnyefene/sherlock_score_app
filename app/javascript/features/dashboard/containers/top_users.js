import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';

export default class TopUsers extends React.Component {
  render() {
    const { className } = this.props;

    const views = [
      {
        title: 'Top users',
        tab: 'Top',
        columns: [],
        data: [],
        seeAll: ''
      },
      {
        title: 'New users',
        tab: 'New',
        columns: [],
        data: [],
        seeAll: ''
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
