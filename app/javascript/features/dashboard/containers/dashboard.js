import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';

import { track } from 'util/track';
import lookup from 'decorators/simple_lookup';
import Dashboard from 'features/dashboard/components/dashboard';

const stores = {
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboards`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id;

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class DashboardContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  componentDidMount() {
    track('Dashboard viewed');
  }

  render() {
    const { scoresStore, lookup, product, match } = this.props;
    const score =
      scoresStore.scores.items.find(
        ({ id }) => id === Number(match.params.id)
      ) || {};
    const hasAccountMapping = Boolean(product.get('account_id_mapping'));

    return (
      <Dashboard
        name={score.name}
        data={lookup}
        product={product}
        scoreId={score.id}
        hasAccountMapping={hasAccountMapping}
      />
    );
  }
}

export default DashboardContainer;
