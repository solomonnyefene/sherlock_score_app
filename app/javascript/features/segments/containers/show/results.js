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

const path = ({ scoresStore, id, order, by, limit, offset }) => {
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

const defaults = () => ({
  order: 'DESC',
  by: 'score',
  limit: 10,
  offset: 0,
});

@injectStores(stores)
@lookup({ path, shouldUpdate, defaults })
@observer
class ResultsContainer extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
    limit: PropTypes.number,
    offset: PropTypes.number,
    handleOrder: PropTypes.func.isRequired,
    handleOrderBy: PropTypes.func.isRequired,
    handleLimit: PropTypes.func.isRequired,
    handleOffset: PropTypes.func.isRequired,
  };

  _handlePageChange = page => {
    const { handleOffset, limit } = this.props;

    handleOffset((page - 1) * limit);
  }

  render () {
    const { lookup, scope, segmentsStore, id, offset, limit } = this.props;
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
        perPage={limit}
        totalPages={Math.ceil(total / limit)}
        currentPage={Math.ceil(offset / limit) + 1}
      />
    );
  }
}

export default ResultsContainer;
