import React from 'react';

import lookup from 'decorators/simple_lookup';
import Table from 'components/new_table';
import { injectStores } from 'lib/stores';

const LIST_LIMIT = 5;

const stores = {
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore, view }) => {
  const scoreId = scoresStore.currentScoreId;
  const { segmentId, url, account } = view;
  const scope = account ? 'accounts' : 'users';

  if (url) {
    return `/app/scores/${scoreId}/${scope}?${url}&limit=${LIST_LIMIT}`;
  }

  return `/app/scores/${scoreId}/${scope}?segment=${segmentId}&limit=${LIST_LIMIT}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id) ||
  (!prevProps.view && props.view) ||
  (prevProps.view && props.view && (prevProps.view.segmentId !== props.view.segmentId))
);

@injectStores(stores)
@lookup({ path, shouldUpdate })
export default class ScopedListView extends React.Component {
  render() {
    const { view, lookup } = this.props;
    const data = lookup ? lookup.results : [];

    return (
      <Table
        data={data}
        columns={view.columns}
        pageSize={LIST_LIMIT}
        showPagination={false}
        sortable={false}
        loading={!lookup}
        noDataText={null}
      />
    )
  }
}
