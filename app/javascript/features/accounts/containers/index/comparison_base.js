import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import map from 'lodash/map';
import remove from 'lodash/remove';

import lookup from 'decorators/simple_lookup';
import { injectStores } from 'lib/stores';
import ComparisonBase from 'features/accounts/components/index/comparison_base';

const path = ({ scoresStore, segmentId, lookback = 7 }) => {
  const scoreId = scoresStore.currentScoreId;

  return `
    /app/scores/${scoreId}/accounts-breakdown?lookback=${lookback}&segment=${segmentId}
  `;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.segmentId !== props.segmentId)
);

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class ComparisonBaseContainer extends React.Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    segmentId: PropTypes.number,
    segments: PropTypes.array,
    lookback: PropTypes.number,
    lookup: PropTypes.object,
  };

  state = {
    selectedSegmentId: -1,
  };

  mapSegmentOptions () {
    const {
      segments,
    } = this.props;

    return map(segments, ({ id, name }) => {
      return {
        id,
        name,
        key: id,
      };
    });
  };

  getComparisonOptions () {
    const {
      segmentId,
    } = this.props;

    const defaultOptions = [
      {
        id: 0,
        key: 0,
        name: 'All accounts',
      },
      {
        id: -1,
        key: -1,
        name: 'All active accounts',
      },
    ];

    const options = [
      ...defaultOptions,
      ...this.mapSegmentOptions(),
    ];

    remove(options, { id: segmentId || 0 });

    return options;
  };

  onBaseChange (key) {
    // @ TODO handle key
  };

  render () {
    const {
      lookup,
    } = this.props;

    const data = lookup ? lookup.results : [];
    const options = this.getComparisonOptions();

    return (
      <ComparisonBase
        options={options}
        baseSegmentId={options[0].id}
        onBaseChange={this.onBaseChange}
      />
    );
  };
}

export default ComparisonBaseContainer;
