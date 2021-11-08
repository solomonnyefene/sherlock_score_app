import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import AlertsTable from 'features/alerts/containers/index/alerts_table';
import Button from 'components/button_with_icon';
import Card from 'components/card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import styles from './index.module.scss';
import { LABEL_TRIGGER_TYPES } from 'features/alerts/constants';
import { track } from 'util/track';
import { withUseRole } from '../../../../lib/hooks/useRole';
import AccessWarning from '../../../../../javascript/components/access_warning';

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
    const { alerts } = this.props;

    return map(alerts, (alert) => {
      const {
        id,
        name,
        live,
        filter_type,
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
          filter_type,
          label: LABEL_TRIGGER_TYPES[filter_type],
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

  renderNewButton = (disabled) => {
    const children = (
      <Button
        variant="primary"
        key="new"
        onClick={disabled ? null : this.onClickNewAlert}
        disabled={disabled}
      >
        + New alert
      </Button>
    );

    return disabled ? (
      <AccessWarning
        action="create new alert"
        children={children}
        position="end"
      />
    ) : (
      children
    );
  };

  render() {
    const {
      alerts,
      loading,
      toggleLive,
      deleteAlert,
      checkPermission,
    } = this.props;
    const [
      hasEditPermission,
      hasDeletePermission,
      hasCreatePermission,
    ] = checkPermission(['alert:update', 'alert:delete', 'alert:create']);

    return (
      <>
        <PageHeader
          actions={[this.renderNewButton(!hasCreatePermission)]}
          title={<PageTitle value="Alerts" />}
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
            ) : (
              !loading && (
                <div className={styles.emptyContainer}>
                  <div className={styles.title}>
                    You don't have any alerts yet
                  </div>
                  <div className={styles.subtitle}>
                    Get real-time and daily notifications on key events
                  </div>
                  {this.renderNewButton(!hasCreatePermission)}
                </div>
              )
            )}
          </Card>
        </div>
      </>
    );
  }
}

export default withUseRole(Index);
