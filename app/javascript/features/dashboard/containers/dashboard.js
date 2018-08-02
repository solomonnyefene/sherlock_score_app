import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Dashboard from 'features/dashboard/components/dashboard';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class DashboardContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { scoresStore } = this.props;
    const score = scoresStore.currentScore;

    return <Dashboard name={score.name} />;
  }
}

export default DashboardContainer;

