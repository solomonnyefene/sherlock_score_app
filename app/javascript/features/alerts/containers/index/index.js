import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import QueryString from 'query-string';
import find from 'lodash/find';

import Index from '../../components/index';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/alerts-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

const stores = {
  alertsStore: 'alertsStore',
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Alerts extends React.Component {
  state = {
    loading: false,
  };
  
  constructor (props) {
    super(props);

    // if(!this.props.location.search || !QueryString.parse(this.props.location.search).segment) {
      // this.props.history.push({
        // pathname: '/alerts',
      // });
    // }
  }

  componentDidMount () {
    analytics.track('User overview viewed');
  }

  get selectedSegmentId () {
    if (!this.props.location.search) {
      return -1;
    }
    
    const query = QueryString.parse(this.props.location.search);
    
    if (!query || !query.segment) {
      return -1;
    }
    
    switch(query.segment) {
      case 'all':
        return null;
      case 'active':
        return -1;
    }

    return parseInt(query.segment);
  }

  onSelectAlert = id => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      showFilters: false,
      showCreateSegment: false,
    });

    let parsedId = id;
    switch(id) {
      case null:
        parsedId = 'all'; break;
      case -1:
        parsedId = 'active';
    }

    this.props.history.push({
      pathname: `/alerts/${this.props.alertsStore.currentAlertId}`,
    });
  };

  reloadData = () => {
    this.setState({ loading: true });

     return this.props.reload()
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