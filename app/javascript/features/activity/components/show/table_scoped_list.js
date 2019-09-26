import React from 'react';
import Table from 'components/new_table';

const LIST_LIMIT = 10;

export default class ScopedListView extends React.Component {
  render() {
    const { view } = this.props;
    const { listSize = LIST_LIMIT, data } = view;

    return (
      <Table
        data={data}
        columns={view.columns}
        pageSize={listSize}
        showPagination={false}
        sortable={false}
        loading={false}
        noDataText={null}
      />
    );
  }
}
