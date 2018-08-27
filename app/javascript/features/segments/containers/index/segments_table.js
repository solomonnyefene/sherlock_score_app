import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { find, get, orderBy } from 'lodash';
import lookup from 'decorators/simple_lookup_with_pagination';
import SegmentsTable from 'features/segments/components/index/segments_table';
import { injectStores } from 'lib/stores';
import { segmentsEditPath } from 'features/segments/routes/helpers';

const path = ({ scoresStore, scope, order, by, limit, offset }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/segment_queries?scope=${scope}&order=${order}&by=${by}&limit=${limit}&offset=${offset}`;
};

const shouldUpdate = (prevProps, props) => {
  return (
    prevProps.currentScore.id !== props.currentScore.id ||
    prevProps.scope !== props.scope
  );
};

const defaults = () => ({
  order: 'DESC',
  by: 'average_score',
  limit: 50,
  offset: 0,
});

const stores = {
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore',
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate, defaults })
@observer
class SegmentsTableContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.string.isRequired,
    lookup: PropTypes.object,
    history: PropTypes.object.isRequired,
    limit: PropTypes.number,
    offset: PropTypes.number,
    order: PropTypes.string,
    by: PropTypes.string,
    handleSort: PropTypes.func.isRequired,
  };

  _handleEdit = ({ id }) => {
    const { history } = this.props;

    history.push(segmentsEditPath({ id }));
  };

  _handleDelete = ({ id }) => {
    const { segmentsStore } = this.props;

    segmentsStore.segments.deleteSegment(id);
  };

  _getData () {
    const { segmentsStore, lookup, scope } = this.props;
    const defaults = segmentsStore.segments.default(scope);
    const custom = segmentsStore.segments.scope(scope);

    return [...defaults, ...custom].map(segment => {
      const results = get(lookup, 'segments', []);
      const result = find(results, { segment_id: segment.id }) || {};

      return {
        id: segment.id,
        isDefault: segment.default,
        name: segment.name,
        count: result.count || 0,
        average_score: result.average_score || 0
      };
    });
  }

  render () {
    const { lookup, scope, handleSort, by, order } = this.props;
    const data = this._getData();
    const sortedData = orderBy(data, by, order);

    return (
      <SegmentsTable
        scope={scope}
        handleEdit={this._handleEdit}
        handleDelete={this._handleDelete}
        segments={sortedData}
        isLoading={!lookup}
        handleSort={handleSort}
      />
    );
  }
}

export default SegmentsTableContainer;
