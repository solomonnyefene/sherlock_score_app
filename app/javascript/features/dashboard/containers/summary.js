import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import Summary from 'features/dashboard/components/summary';
import LoadingSummary from 'features/dashboard/components/loading/summary';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/summary`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class SummaryContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { scoresStore, lookup } = this.props;
    const score = scoresStore.currentScore;

    if (!lookup) {
      return <LoadingSummary lookback={score.lookback} />;
    }

    return (
      <Summary
        {...this.props}
        lookback={score.lookback}
        totalScore={lookup.total_score}
        totalScoreOverTime={lookup.over_time || []}
        averageScore={lookup.average_score}
        totalActiveUsers={lookup.count}
      />
    );
  }
}

export default SummaryContainer;

