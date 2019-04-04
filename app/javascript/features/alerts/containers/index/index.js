import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import find from 'lodash/find';

import Index from '../../components/index';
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
  segmentsStore: 'segmentsStore',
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
      segments: [],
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
      segmentsStore,
    } = this.props;

    this.setState({ loading: true });

    return alertsStore.alerts.loadAlerts()
      .then(() => segmentsStore.segments.loadSegments())
      .then(segments => this.setState({ segments }))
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

  mapAlerts = () => {
    const {
      segments,
      slackChannels,
    } = this.state;

    const {
      lookup,
    } = this.props;

    return map(lookup, alert => {
      const {
        segment_id: segmentId,
        slack_channel_id: slackId,
      } = alert;

      const segment = find(segments, { id: segmentId });
      const channel = find(slackChannels, { id: slackId });

      const segmentName = (segment && segment.name) || segmentId;
      const channelName = (channel && channel.name) || slackId;

      return {
        ...alert,
        segment_name: segmentName,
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
      />
    );
  }
}

export default Alerts;
