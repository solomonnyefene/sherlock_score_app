import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import find from 'lodash/find';

import Index from '../../components/index';
import { put, destroy } from 'util/request_helpers';
import lookup from 'decorators/simple_lookup';
import { alertsPath } from 'features/alerts/routes/helpers';
import { slackChannelsPath } from 'features/alerts/routes/helpers';

const path = () => {
  return alertsPath();
};

const shouldUpdate = (prevProps, props) => (
  prevProps.product.id !== props.product.id
);

const stores = {
  alertsStore: 'alertsStore',
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Alerts extends React.Component {
  constructor (props) {
    super(props);

    this.state = {
      loading: false,
      slackChannels: [],
    };
  }

  componentDidMount () {
    this.fetchData();
    analytics.track('Alerts list viewed');
  }

  fetchData = () => {
    const {
      alertsStore,
    } = this.props;

    this.setState({ loading: true });

    return alertsStore.alerts.loadAlerts()
      .then(() => fetch(slackChannelsPath()))
      .then(response => response.json())
      .then(({ channels }) => {
        this.setState({
          loading: false,
          slackChannels: channels,
        });
      })
      .catch();
  };

  toggleLive = (id, live) => {
    return put(alertsPath(id), { live })
      .then(() => this.props.reload());
  };

  deleteAlert = id => {
    return destroy(alertsPath(id))
      .then(() => this.props.reload());
  };

  mapAlerts = () => {
    const {
      slackChannels,
    } = this.state;

    const {
      lookup,
    } = this.props;

    return map(lookup, alert => {
      const {
        slack_channel_id: slackId,
      } = alert;

      const channel = find(slackChannels, { id: slackId });
      const channelName = (channel && channel.name) || slackId;

      return {
        ...alert,
        slack_channel_name: channelName,
      };
    });
  };

  render() {
    const {
      loading,
    } = this.state;

    const alerts = this.mapAlerts();

    return (
      <Index
        alerts={alerts}
        loading={loading}
        toggleLive={this.toggleLive}
        deleteAlert={this.deleteAlert}
      />
    );
  }
}

export default Alerts;
