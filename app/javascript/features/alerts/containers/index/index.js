import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import QueryString from 'query-string';

import Index from '../../components/index';
import lookup from 'decorators/simple_lookup';
import { alertsPath } from 'features/alerts/routes/helpers';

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
      loading: false
    };
  }

  componentDidMount () {
    this.fetchData();
    analytics.track('User overview viewed');
  }

  fetchData = () => {
    const {
      alertsStore,
    } = this.props;

    this.setState({ loading: true });

    return alertsStore.alerts.loadAlerts()
      .then(() => this.setState({ loading: false }));
  };

  render() {
    const { loading } = this.state;
    const { total_alerts, total_active_alerts } = this.props.lookup || {};
    const { by } = QueryString.parse(this.props.location.search);

    return (
      <Index
        scope="alerts"
        totalCount={total_alerts}
        totalActiveCount={total_active_alerts}
        loading={loading}
        selectedSegmentId={this.selectedSegmentId}
        onSelectAlert={this.onSelectAlert}
        onClickActivationSettings={this.onClickActivationSettings}
        by={by}
      />
    );
  }
}

export default Alerts;