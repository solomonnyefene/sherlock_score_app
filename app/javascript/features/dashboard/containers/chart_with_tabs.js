import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import ChartWithTabs from 'features/dashboard/components/summary';
import Loading from 'components/loading';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/summary`;
};

@lookup({ path })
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
      return <Loading />;
    }

    return (
      <ChartWithTabs />
    );
  }
}

export default ChartWithTabsContainer;

