import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import map from 'lodash/map';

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
    getAdoption: PropTypes.func.isRequired,
    options: PropTypes.array.isRequired,
    scope: PropTypes.string.isRequired,
    segmentId: PropTypes.number,
    lookback: PropTypes.number,
    lookup: PropTypes.object,
  };

  constructor(props) {
    super(props);

    this.state = {
      segmentId: props.segmentId,
    };
  }

  handleComparisonBaseUpdate () {
    const {
      segmentId,
    } = this.state;

    const {
      scope,
      lookup,
      getAdoption,
    } = this.props;

    const events = lookup ? lookup.results : [];

    const mappedEvents = map(events, event => {
      const avgTimes = event[`avg_times_per_${scope}`];

      return {
        id: event.id,
        adoption: getAdoption(avgTimes, segmentId),
      };
    });
  }

  onBaseChange (key) {
    const {
      lookback,
      scoresStore,
    } = this.props;

    this.setState({
      segmentId: key,
    });

    const reloadProps = {
      lookback,
      scoresStore,
      segmentId: key,
    };
    
    this.props.reload(reloadProps);
  };

  render () {
    const {
      options,
      segmentId,
    } = this.props;

    this.handleComparisonBaseUpdate();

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
