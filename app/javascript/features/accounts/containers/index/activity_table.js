import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import isNil from 'lodash/isNil';

import lookup from 'decorators/simple_lookup_with_pagination';
import { injectStores } from 'lib/stores';
import ActivityTable from 'features/accounts/components/index/activity_table';
import { track } from 'util/track';

const path = ({ scoresStore, order, by, limit, offset, segmentId, lookback }) => {
  const scoreId = scoresStore.currentScoreId;
  let url = `/app/scores/${scoreId}/accounts-breakdown?order=${order}&by=${by}&limit=${limit}&offset=${offset}&lookback=${lookback}`;
  if (!isNil(segmentId)) {
    url += `&segment=${segmentId}`;
  }
  
  return url;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id) ||
  (prevProps.segmentId !== props.segmentId)
);

const defaults = () => ({
  order: 'DESC',
  by: 'total_score',
  limit: 100,
  offset: 0,
  lookback: 7
});

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate, defaults })
@observer
class ActivityTableContainer extends React.Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
    history: PropTypes.object.isRequired,
    limit: PropTypes.number,
    offset: PropTypes.number,
    order: PropTypes.string,
    by: PropTypes.string,
    handleSort: PropTypes.func.isRequired,
    handleOffset: PropTypes.func.isRequired
  };

  componentDidMount() {
    track('Account activity breakdown viewed');
  }

  render () {
    const {
      lookup,
      segment,
      segments,
      segmentId,
      totalGroups,
      totalActiveGroups,
      offset,
      handleSort,
      handleOffset,
    } = this.props;

    let data = [];
    let currentPage = 1;
    let total = 0;
    let totalPages = 1;
    let perPage = 50;

    if (lookup) {
      data = lookup.results;
      total = lookup.total;
      perPage = lookup.limit;
      currentPage = Math.floor(offset / perPage) + 1;
      totalPages = Math.ceil(total / perPage);
    }

    return (
      <ActivityTable
        events={data}
        segment={segment}
        segments={segments}
        segmentId={segmentId}
        totalGroups={totalGroups}
        totalActiveGroups={totalActiveGroups}
        isLoading={!lookup}
        total={total}
        currentPage={currentPage}
        totalPages={totalPages}
        perPage={perPage}
        handleSort={handleSort}
        handleOffset={handleOffset}
        handleLookback={lookback => this.props.handlePagination({ lookback })}
        scoreId={this.props.scoresStore.currentScoreId}
      />
    );
  }
}

export default ActivityTableContainer;
