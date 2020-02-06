import React from 'react';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import Index from '../../components/index';
import api from 'api';
import { workflowsPath } from 'features/workflows/routes/helpers';
import { track } from 'util/track';

const stores = {
  workflowsStore: 'workflowsStore'
};

@withRouter
@injectStores(stores)
@observer
class Workflows extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.fetchData();
    track('Workflows list viewed');
  }

  fetchData = () => {
    const { workflowsStore } = this.props;

    return workflowsStore.workflows
      .loadWorkflows()
      .then()
      .catch();
  };

  getBodyTrack = workflow => ({
    'Workflow name': workflow.name,
    'Delivery type': workflow.channel.type,
    'Workflow type': workflow.trigger.type,
    Frequency: workflow.frequency.type
  });

  deleteWorkflow = workflow => id => {
    const { workflowsStore } = this.props;

    return api
      .delete(workflowsPath(id))
      .then(() => workflowsStore.workflows.loadWorkflows())
      .then(() => {
        const bodyTrack = this.getBodyTrack(workflow);
        track('Workflow deleted', bodyTrack);
      });
  };

  render() {
    const { workflowsStore } = this.props;
    const { syncing: loading, items: workflows } = workflowsStore.workflows;

    return (
      <Index
        deleteWorkflow={this.deleteWorkflow}
        loading={loading}
        workflows={workflows || []}
      />
    );
  }
}

export default Workflows;
