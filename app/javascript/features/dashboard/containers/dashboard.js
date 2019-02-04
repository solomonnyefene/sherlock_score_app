import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import lookup from 'decorators/simple_lookup';
import Dashboard from 'features/dashboard/components/dashboard';

const stores = {
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboards`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class DashboardContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { scoresStore, lookup } = this.props;
    const score = scoresStore.currentScore;

    return <Dashboard name={score.name} data={lookup} />;
  }
}

export default DashboardContainer;
