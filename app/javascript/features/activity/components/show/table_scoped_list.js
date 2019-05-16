import React from "react";
import Table from "components/new_table";

const LIST_LIMIT = 5;

export default class ScopedListView extends React.Component {
  render() {
    const { view } = this.props;
    const { listSize = LIST_LIMIT } = view;
    const data = new Array(10).fill({
        id: 827,
        score: 88,
        events: 10,
        name: "Lucidchart",
        email: "jubalde@enshored.com"
      })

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
