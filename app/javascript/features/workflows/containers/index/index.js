import React from 'react';
import find from 'lodash/find';
import map from 'lodash/map';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import Index from '../../components/index';
import api from 'api';
import lookup from 'decorators/simple_lookup';
import {
  slackChannelsPath,
  workflowsPath
} from 'features/workflows/routes/helpers';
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
      loading: false,
      slackChannels: []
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
      .then(() => fetch(slackChannelsPath()))
      .then(response => response.json())
      .then(({ channels }) => {
        this.setState({
          loading: false,
          slackChannels: channels
        });
      })
      .catch();
  };

  toggleLive = workflow => (id, live) => {
    return api
      .put(workflowsPath(id), { live })
      .then(() => this.props.reload())
      .then(() => {
        const bodyTrack = this.getBodyTrack(workflow);
        track(live ? 'Workflow set live' : 'Workflow paused', bodyTrack);
      });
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

  mapWorkflows = () => {
    const { slackChannels } = this.state;

    const { lookup } = this.props;

    return map(lookup, workflow => {
      const { slack_channel_id: slackId } = workflow;

      const channel = find(slackChannels, { id: slackId });
      const channelName = (channel && channel.name) || slackId;

      return {
        ...workflow,
        slack_channel_name: channelName
      };
    });
  };

  render() {
    const { loading } = this.state;
    const workflows = this.mapWorkflows();

    return (
      <Index
        deleteWorkflow={this.deleteWorkflow}
        loading={loading}
        toggleLive={this.toggleLive}
        workflows={workflows}
      />
    );
  }
}

export default Workflows;
