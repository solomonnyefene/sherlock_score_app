import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import noop from 'lodash/noop';

import styles from './index.scss';
import Card from 'components/card';
import Button from 'components/button_with_icon';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import AlertsTable from 'features/alerts/containers/index/alerts_table';

const getTriggerLabel = type => {
  switch (type) {
    case 'segment':
      return 'Entering a segment';
    case 'score':
      return 'Score changes';
    case 'new_users':
      return 'New users';
    case 'activation':
      return 'Activation changes';
    case 'custom':
      return 'Custom';
    default:
      return '';
  }
};

@withRouter
@observer
class Index extends React.Component {
  static propTypes = {
    alerts: PropTypes.array,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    deleteAlert: PropTypes.func,
  };

  state = {
    alerts: [],
    loading: false,
    toggleLive: noop,
    deleteAlert: noop,
  };

  mapAlerts = () => {
    const {
      alerts,
    } = this.props;

    return map(alerts, alert => {
      const {
        id,
        name,
        live,
        type,
        channel,
        frequency,
        slack_channel_name,
      } = alert;

      return {
        id,
        name,
        live,
        channel: {
          type: channel,
          label: channel === 'slack' ? `#${slack_channel_name}` : '',
        },
        trigger: {
          type,
          label: getTriggerLabel(type),
        },
        frequency: {
          type: frequency,
          label: frequency,
        },
      };
    });
  };

  onClickNewAlert = () => {
    this.props.history.push('/alerts/new');
  };

  renderNewButton = () => (
    <Button varienty="primary" key="new" onClick={this.onClickNewAlert}>
      + New alert
    </Button>
  );

  render() {
    const {
      alerts,
      loading,
      toggleLive,
      deleteAlert,
    } = this.props;

    return (
      <div className={styles.container}>
        <PageHeader
          title={
            <PageTitle value="Alerts" />
          }
          actions={[
            this.renderNewButton(),
          ]}
        />
        <div className={styles.content}>
          <Card className={styles.tableCard}>
            {alerts.length ? (
              <AlertsTable
                loading={loading}
                data={this.mapAlerts()}
                toggleLive={toggleLive}
                deleteAlert={deleteAlert}
              />
            ) : (
              <div className={styles.emptyContainer}>
                <div className={styles.title}>
                  You don't have any alerts yet
                </div>
                <div className={styles.subtitle}>
                  Get real-time and daily notifications on key events
                </div>
                { this.renderNewButton() }
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }
}

export default Index;
