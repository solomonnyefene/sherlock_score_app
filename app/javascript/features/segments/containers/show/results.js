import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { get } from 'lodash';
import lookup from 'decorators/simple_lookup_with_pagination';
import Results from 'features/segments/components/show/results';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore, id, order = 'DESC', by = 'score', limit = 10, offset = 0 }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/segment_queries/${id}?order=${order}&by=${by}&limit=${limit}&offset=${offset}`;
};

const shouldUpdate = (prevProps, props) => {
  return (
    prevProps.currentScore.id !== props.currentScore.id ||
    prevProps.scope !== props.scope ||
    prevProps.id !== props.id
  );
};

const PER_PAGE = 10;

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class ResultsContainer extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
    currentOrder: PropTypes.string,
    currentOrderBy: PropTypes.string,
    currentLimit: PropTypes.number.isRequired,
    currentOffset: PropTypes.number.isRequired,
    handleOrder: PropTypes.func.isRequired,
    handleOrderBy: PropTypes.func.isRequired,
    handleLimit: PropTypes.func.isRequired,
    handleOffset: PropTypes.func.isRequired,
  };

  _handlePageChange = page => {
    const { handleOffset } = this.props;

    handleOffset((page - 1) * PER_PAGE);
  }

  render () {
    const { lookup, scope, segmentsStore, id, currentOffset } = this.props;
    const segment = segmentsStore.segments.get(id);
    const total = get(lookup, 'total', 0);
    const data = get(lookup, 'results', []);
    const errors = get(lookup, 'messages', []);

    return (
      <Results
        total={data.length}
        data={data}
        isLoading={!lookup}
        scope={segment.scope}
        errors={errors}
        onPageChange={this._handlePageChange}
        perPage={PER_PAGE}
        totalPages={total / PER_PAGE}
        currentPage={Math.floor(currentOffset / PER_PAGE) + 1}
      />
    );
  }
}

export default ResultsContainer;
