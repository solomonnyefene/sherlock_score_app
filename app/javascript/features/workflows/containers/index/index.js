import React from 'react';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import Index from '../../components/index';
import api from 'api';
import lookup from 'decorators/simple_lookup';
import { workflowsPath } from 'features/workflows/routes/helpers';
import { track } from 'util/track';

const path = () => workflowsPath();

const shouldUpdate = (prevProps, props) =>
  prevProps.product.id !== props.product.id;

const stores = {
  workflowsStore: 'workflowsStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Workflows extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      loading: false
    };
  }

  componentDidMount() {
    this.fetchData();
    track('Workflows list viewed');
  }

  fetchData = () => {
    const { workflowsStore } = this.props;

    this.setState({ loading: true });

    return workflowsStore.workflows
      .loadWorkflows()
      .then(() => {
        this.setState({ loading: false });
      })
      .catch();
  };

  getBodyTrack = workflow => ({
    'Workflow name': workflow.name,
    'Delivery type': workflow.channel.type,
    'Workflow type': workflow.trigger.type,
    Frequency: workflow.frequency.type
  });

  deleteWorkflow = workflow => id => {
    return api
      .delete(workflowsPath(id))
      .then(() => this.props.reload())
      .then(() => {
        const bodyTrack = this.getBodyTrack(workflow);
        track('Workflow deleted', bodyTrack);
      });
  };

  render() {
    const { loading } = this.state;
    const workflows = this.props.lookup || [];

    return (
      <Index
        deleteWorkflow={this.deleteWorkflow}
        loading={loading}
        workflows={workflows}
      />
    );
  }
}

export default Workflows;
