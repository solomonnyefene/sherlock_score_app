import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import SegmentsTable from 'features/segments/components/segments_table';
import { injectStores } from 'lib/stores';

const path = ({ scoresStore, scope }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/segments/overview?scope=${scope}`;
};

const shouldUpdate = (prevProps, props) => {
  return (
    prevProps.currentScore.id !== props.currentScore.id ||
    prevProps.scope !== props.scope
  );
};

const stores = {
  segmentsStore: 'segmentsStore',
};

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class SegmentsTableContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.string.isRequired,
    lookup: PropTypes.object,
  };

  _handleEdit = ({ id }) => {
    const { history } = this.props;

    history.push(segmentsEditPath({ id }));
  };

  _handleDelete = ({ id }) => {
    const { scoresStore } = this.props;

    // ...
  };

  render () {
    const { scoresStore, segmentsStore, lookup, scope } = this.props;
    const score = scoresStore.currentScore;

    if (!lookup) {
      return null;
    }

    const data = lookup.segments.map(({ count, average_score, segment_id }) => {
      const segment = segmentsStore.segments.get(segment_id);
      const name = segment ? segment.name : 'NO NAME';

      return {
        id: segment_id,
        isDefault: segment.default,
        name,
        count,
        average_score,
      };
    });

    return (
      <SegmentsTable
        scope={scope}
        handleEdit={this._handleEdit}
        handleDelete={this._handleDelete}
        segments={data}
      />
    );
  }
}

export default SegmentsTableContainer;
