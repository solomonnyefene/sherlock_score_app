import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import WorkflowsTable from 'features/workflows/containers/index/workflows_table';
import Button from 'components/button_with_icon';
import Card from 'components/card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import styles from './index.module.scss';
import { LABEL_TRIGGER_TYPES } from 'features/workflows/constants';
import { track } from 'util/track';

@withRouter
@observer
class Index extends React.Component {
  static propTypes = {
    alerts: PropTypes.array,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    deleteWorkflow: PropTypes.func
  };

  state = {
    workflows: [],
    loading: false,
    toggleLive: noop,
    deleteWorkflow: noop
  };

  mapWorkflows = () => {
    const { alerts } = this.props;

    return map(alerts, alert => {
      const {
        id,
        name,
        live,
        type,
        channel,
        frequency,
        slack_channel_name
      } = alert;

      return {
        id,
        name,
        live,
        channel: {
          type: channel,
          label: channel === 'slack' ? `#${slack_channel_name}` : ''
        },
        trigger: {
          type,
          label: LABEL_TRIGGER_TYPES[type]
        },
        frequency: {
          type: frequency,
          label: frequency
        }
      };
    });
  };

  onClickNewWorkflow = () => {
    track('Workflow created');
    this.props.history.push('/workflows/new');
  };

  renderNewButton = () => (
    <Button varienty="primary" key="new" onClick={this.onClickNewWorkflow}>
      + New workflow
    </Button>
  );

  render() {
    const { alerts, loading, toggleLive, deleteWorkflow } = this.props;

    return (
      <>
        <PageHeader
          actions={[this.renderNewButton()]}
          title={<PageTitle value="Workflows" />}
        />
        <div className={styles.container}>
          <Card className={styles.tableCard}>
            {alerts.length ? (
              <WorkflowsTable
                loading={loading}
                data={this.mapWorkflows()}
                toggleLive={toggleLive}
                deleteWorkflow={deleteWorkflow}
              />
            ) : (
              !loading && (
                <div className={styles.emptyContainer}>
                  <div className={styles.title}>
                    You don't have any workflows yet
                  </div>
                  <div className={styles.subtitle}>
                    Get real-time and daily notifications on key events
                  </div>
                  {this.renderNewButton()}
                </div>
              )
            )}
          </Card>
        </div>
      </>
    );
  }
}

export default Index;
