import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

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

@observer
class Index extends React.Component {
  static propTypes = {
    segments: PropTypes.array,
    selectedSegmentId: PropTypes.number,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    loading: PropTypes.bool,
    onSelectSegment: PropTypes.func,
    onCreateSegment: PropTypes.func,
    onDeleteSegment: PropTypes.func,
    onClickActivationSettings: PropTypes.func,
    hasActivation: PropTypes.bool,
  };

  state = {
    showFilters: false,
    showCreateSegment: false,
    hasActivation: false,
    menuOpen: true,
  };

  renderNewAlertButton = () => {
    return (
      <Button
        children="+ New alert"
        className={styles.newAlertButton}
      />
    );
  };

  renderHeader = () => {
    const actions = [
      this.renderNewAlertButton(),
    ];

    const title = (
      <PageTitle
        text="Alerts"
      />
    );

    return (
      <PageHeader
        title={title}
        actions={actions}
      />
    );
  };

  renderContent() {
    const {
      loading,
    } = this.props;

    return (
      <Card className={styles.tableCard}>
        <AlertsTable
          data={DATA}
          loading={loading}
        />
      </Card>
    );
  }

  render() {
    return (
      <div className={styles.container}>
        { this.renderHeader() }
        <div className={styles.content}>
            { this.renderContent() }
        </div>
      </div>
    );
  }
}

export default Index;
