import React from 'react';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import Index from '../../components/index';
import api from 'api';
import { actionsPath } from 'features/workflows/routes/helpers';
import { track } from 'util/track';

const stores = {
  actionsStore: 'actionsStore'
};

@withRouter
@injectStores(stores)
@observer
class Actions extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.fetchData();
    track('Actions list viewed');
  }

  fetchData = () => {
    const { actionsStore } = this.props;

    return actionsStore.actions
      .loadActions()
      .then()
      .catch();
  };

  getBodyTrack = action => ({
    'Action name': action.name,
    'Delivery type': action.channel.type,
    'Action type': action.trigger.type,
    Frequency: action.frequency.type
  });

  deleteAction = action => id => {
    const { actionsStore } = this.props;

    return api
      .delete(actionsPath(id))
      .then(() => actionsStore.actions.loadActions())
      .then(() => {
        const bodyTrack = this.getBodyTrack(action);
        track('Action deleted', bodyTrack);
      });
  };

  render() {
    const { actionsStore } = this.props;
    const { syncing: loading, items: actions } = actionsStore.actions;

    return (
      <Index
        deleteAction={this.deleteAction}
        loading={loading}
        actions={actions || []}
      />
    );
  }
}

export default Actions;
