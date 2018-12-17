import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import map from 'lodash/map';
import keyBy from 'lodash/keyBy';
import isFunction from 'lodash/isFunction';

import lookup from 'decorators/simple_lookup';
import { injectStores } from 'lib/stores';
import ComparisonBase from 'components/activity_table/components/comparison_base';

const path = ({ scope, scoresStore, segmentId, lookback }) => {
  const scoreId = scoresStore.currentScoreId;
  const scopeName = scope === 'group' ? 'account' : scope;
  const url = `/app/scores/${scoreId}/${scopeName}s-breakdown?order=DESC&by=total_score&limit=100&offset=0&lookback=${lookback}`;
  const nullSegment = !segmentId || segmentId === 0;
  
  return `${url}${nullSegment ? '' : `&segment=${segmentId}`}`;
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
    onComparisonBaseChange: PropTypes.func,
    segmentName: PropTypes.string,
    segmentId: PropTypes.number,
    lookback: PropTypes.number,
    lookup: PropTypes.object,
  };

  constructor (props) {
    super(props);

    this.state = {
      segmentId: props.segmentId,
      segmentName: props.segmentName,
    };
  };

  shouldComponentUpdate(nextProps) {
    return (this.props.lookup !== nextProps.lookup) 
      || (this.props.lookback !== nextProps.lookback)
      || (this.props.segmentId !== nextProps.segmentId);
  };

  componentDidUpdate() {
    this.handleComparisonBaseUpdate();
  };

  handleComparisonBaseUpdate () {
    const {
      segmentId,
      segmentName,
    } = this.state;

    const {
      scope,
      lookup,
      getAdoption,
      onComparisonBaseChange,
    } = this.props;

    const events = lookup ? lookup.results : [];

    const mappedEvents = map(events, event => {
      const avgTimes = event[`active_${scope}s`];

      return {
        id: event.id,
        baseAdoption: getAdoption(avgTimes, segmentId),
      };
    });

    if (isFunction(onComparisonBaseChange)) {
      onComparisonBaseChange(segmentName, keyBy(mappedEvents, 'id'));
    }
  };

  onBaseChange (key, name) {
    const {
      scope,
      reload,
      lookback,
      scoresStore,
    } = this.props;

    this.setState({
      segmentId: key,
      segmentName: name,
    });

    if (reload) {
      const reloadProps = {
        scope,
        lookback,
        scoresStore,
        segmentId: key,
      };

      reload(reloadProps).then(
        this.handleComparisonBaseUpdate.bind(this)
      );
    }
  };

  render () {
    const {
      options,
      segmentId,
    } = this.props;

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
