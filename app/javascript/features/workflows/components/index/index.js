import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';
import noop from 'lodash/noop';
import { observer } from 'mobx-react';
import { Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import Card from 'components/card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import WorkflowsTable from 'features/workflows/containers/index/workflows_table';
import styles from './index.module.scss';
import { LABEL_TRIGGER_TYPES } from 'features/workflows/constants';
import { track } from 'util/track';

@observer
class Index extends React.Component {
  static propTypes = {
    deleteWorkflow: PropTypes.func,
    loading: PropTypes.bool,
    toggleLive: PropTypes.func,
    workflows: PropTypes.array
  };

  state = {
    deleteWorkflow: noop,
    loading: false,
    toggleLive: noop,
    workflows: []
  };

  mapWorkflows = () => {
    const { workflows } = this.props;

    return map(workflows, workflow => {
      const {
        channel,
        frequency,
        id,
        live,
        name,
        slack_channel_name,
        type
      } = workflow;

      return {
        channel: {
          type: channel,
          label: channel === 'slack' ? `#${slack_channel_name}` : ''
        },
        frequency: {
          type: frequency,
          label: frequency
        },
        id,
        live,
        name,
        trigger: {
          type,
          label: LABEL_TRIGGER_TYPES[type]
        }
      };
    });
  };

  render() {
    const { deleteWorkflow, loading, toggleLive, workflows } = this.props;

    return (
      <>
        <PageHeader
          actions={[<NewButton />]}
          title={<PageTitle value="Workflows" />}
        />
        <div className={styles.container}>
          <Card className={styles.tableCard}>
            {workflows.length ? (
              <WorkflowsTable
                data={this.mapWorkflows()}
                deleteWorkflow={deleteWorkflow}
                loading={loading}
                toggleLive={toggleLive}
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
                  <NewButton />
                </div>
              )
            )}
          </Card>
        </div>
      </>
    );
  }
}

const NewButton = () => (
  <Link to="/workflows/new" onClick={trackNew}>
    <Button varienty="primary">+ New workflow</Button>
  </Link>
);

const trackNew = () => track('Workflow created');

export default Index;
