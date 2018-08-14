import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import ChartWithTabs from 'features/dashboard/components/chart_with_tabs';
import LoadingChartWithTabs from 'features/dashboard/components/loading/chart_with_tabs';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/charts`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class ChartWithTabsContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { scoresStore, lookup } = this.props;
    const score = scoresStore.currentScore;

    if (!lookup) {
      return <LoadingChartWithTabs />;
    }

    return (
      <ChartWithTabs
        quantiles={lookup.quantiles} // distribution
        activeUsersCount={lookup.active_users_count} // distribution
        scoreOverTime={lookup.score_over_time} // overtime
        lastExportedAt={lookup.last_exported_at} // overtime
        activeUsersOverTime={lookup.active_users_over_time} // overtime
      />
    );
  }
}

export default ChartWithTabsContainer;
