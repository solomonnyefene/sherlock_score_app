import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import map from 'lodash/map';
import noop from 'lodash/noop';

import styles from './index.module.scss';
import Card from 'components/card';
import Button from 'components/button_with_icon';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import AlertsTable from 'features/alerts/containers/index/alerts_table';
import { LABEL_TRIGGER_TYPES } from 'features/alerts/constants';
import { track } from 'util/track';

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
          label: LABEL_TRIGGER_TYPES[type],
        },
        frequency: {
          type: frequency,
          label: frequency,
        },
      };
    });
  };

  onClickNewAlert = () => {
    track('Alert created');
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
      <Fragment>
        <PageHeader
          box
          title={
            <PageTitle value="Alerts" />
          }
          actions={[
            this.renderNewButton(),
          ]}
        />
        <div className={styles.container}>
          <Card className={styles.tableCard}>
            {alerts.length ? (
              <AlertsTable
                loading={loading}
                data={this.mapAlerts()}
                toggleLive={toggleLive}
                deleteAlert={deleteAlert}
              />
            ) : !loading && (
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
      </Fragment>
    );
  }
}

export default Index;
