import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import map from 'lodash/map';
import { withRouter } from 'react-router-dom';

import styles from './index.scss';
import Card from 'components/card';
import Button from 'components/button';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import AlertsTable from 'features/alerts/containers/index/alerts_table';

const DATA = [
  {
    id: 1,
    name: 'New user enterprise accounts',
    status: 'live',
    channel: {
      type: 'slack',
      label: '#salesalert',
    },
    trigger: {
      type: 'segment',
      label: 'New user',
    },
    frequency: {
      type: 'realtime',
      label: 'Real-time',
    },
  },
  {
    id: 2,
    name: 'Low score paid accounts',
    status: 'paused',
    channel: {
      type: 'slack',
      label: '#salesalert',
    },
    trigger: {
      type: 'segment',
      label: 'New user',
    },
    frequency: {
      type: 'realtime',
      label: 'Real-time',
    },
  },
];

@withRouter
@observer
class Index extends React.Component {
  static propTypes = {
    alerts: PropTypes.array,
    loading: PropTypes.bool,
  };

  state = {
    alerts: [],
    loading: false,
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
        segment_name,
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
          label: segment_name,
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
  }

  render() {
    const { loading } = this.props;

    return (
      <div className={styles.container}>
        <PageHeader
          title={
            <PageTitle value="Alerts" />
          }
          actions={[
            <Button className={styles.newAlertButton} key="new" onClick={this.onClickNewAlert}>
              + New alert
            </Button>
          ]}
        />
        <div className={styles.content}>
          <Card className={styles.tableCard}>
            <AlertsTable
              data={this.mapAlerts()}
              loading={loading}
            />
          </Card>
        </div>
      </div>
    );
  }
}

export default Index;
