import React from 'react';

import lookup from 'decorators/simple_lookup';
import Table from 'components/new_table';
import { injectStores } from 'lib/stores';

const LIST_LIMIT = 5;

const stores = {
  scoresStore: 'scoresStore'
};

const path = ({ scoresStore, view }) => {
  const scoreId = scoresStore.currentScoreId;
  const { segmentId, url, account, listSize = LIST_LIMIT } = view;
  const scope = account ? 'accounts' : 'users';

  if (url) {
    return `/app/scores/${scoreId}/${scope}?${url}&limit=${listSize}&column[]=display_name_with_group`;
  }

  return `/app/scores/${scoreId}/${scope}?segment=${segmentId}&limit=${listSize}&column[]=display_name_with_group`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  (!prevProps.view && props.view) ||
  (prevProps.view &&
    props.view &&
    prevProps.view.segmentId !== props.view.segmentId);

@injectStores(stores)
@lookup({ path, shouldUpdate })
export default class ScopedListView extends React.Component {
  render() {
    const { view, lookup } = this.props;
    const { listSize = LIST_LIMIT } = view;
    const data = lookup ? lookup.results : [];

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
