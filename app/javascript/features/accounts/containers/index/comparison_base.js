import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import lookup from 'decorators/simple_lookup';
import { injectStores } from 'lib/stores';
import ComparisonBase from 'features/accounts/components/index/comparison_base';

const path = ({ scoresStore, segmentId, lookback }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/accounts-breakdown?lookback=${lookback}`;
  
  return `${url}${segmentId === 0 ? '' : `&segment=${segmentId}`}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.segmentId !== props.segmentId)
  || (prevProps.lookback !== props.lookback)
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
    options: PropTypes.array.isRequired,
    segmentId: PropTypes.number,
    lookback: PropTypes.number,
    lookup: PropTypes.object,
  };

  onBaseChange (key) {
    const {
      lookback,
      scoresStore,
    } = this.props;

    const reloadProps = {
      lookback,
      scoresStore,
      segmentId: key,
    };
    
    this.props.reload(reloadProps);
  };

  render () {
    const {
      lookup,
      options,
      segmentId,
    } = this.props;

    const data = lookup ? lookup.results : [];

    return (
      <ComparisonBase
        options={options}
        baseSegmentId={segmentId}
        onBaseChange={this.onBaseChange.bind(this)}
      />
    );
  };
}

export default ComparisonBaseContainer;
