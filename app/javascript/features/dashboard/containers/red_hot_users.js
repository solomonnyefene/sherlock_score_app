import React from 'react';
import ScopedList from 'features/dashboard/components/scoped_list';

export default class RedHotUsers extends React.Component {
  render() {
    const { className } = this.props;

    const views = [
      {
        title: 'Red hot users',
        tab: 'Red hot',
        columns: [],
        data: [],
        seeAll: ''
      },
      {
        title: 'Ice cold users',
        tab: 'Ice cold',
        columns: [],
        data: [],
        seeAll: ''
      }
    ];

    return <ScopedList views={views} className={className} />;
  }
}
