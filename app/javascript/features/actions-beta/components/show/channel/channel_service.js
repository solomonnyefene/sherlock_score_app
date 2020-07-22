import api from '../../../../../api';
import {
  hubspotConnections,
  slackChannelsPath
} from 'features/actions-beta/routes/helpers';
import { noop } from 'lodash/noop';
import { useQuery } from 'react-query';

const slack = (stepData, stepProgress) => {
  const slackChannel = stepData.value.slackChannel;

  const fetchChannels = () => api.get(slackChannelsPath());
  const { data: response, loading, error } = useQuery(
    'slackChannels',
    fetchChannels
  );

  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading
    };
  }

  if (!response.hasOwnProperty('channels')) {
    return {
      isError: true
    };
  }

  const mappedChannels = response.channels.map(channel => ({
    label: `#${channel.name}`,
    value: channel.id
  }));

  const setSlackChannel = newSlackChannel => {
    const newStepProgress = {
      ...stepData.value,
      connectionAuthorizationId: response.connection_authorization_id,
      key: 'slack',
      slackChannel: newSlackChannel
    };

    stepData.setValue(newStepProgress);
    stepProgress.setValue(true);
  };

  if (slackChannel && slackChannel.value && !slackChannel.label) {
    const channel = mappedChannels.find(
      ({ value }) => value === slackChannel.value
    );

    if (channel) {
      setSlackChannel(channel);
    }
  }

  return {
    mappedChannels,
    setSlackChannel,
    slackChannel
  };
};

const hubspot = (stepData, stepProgress) => {
  const fetchHubspot = () => api.get(hubspotConnections());
  const { data: response, loading, error } = useQuery(
    'hubspotConnections',
    fetchHubspot
  );
  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading
    };
  }

  const connectionAuthorizationId =
    response.connections[0].connection_authorization_id;

  if (stepData.value.connectionAuthorizationId === connectionAuthorizationId)
    return;

  const newStepProgress = {
    ...stepData.value,
    connectionAuthorizationId,
    key: 'hubspot'
  };

  stepData.setValue(newStepProgress);
  stepProgress.setValue(true);
  return newStepProgress;
};

export default {
  email: noop,
  hubspot,
  slack,
  webhook: noop
};
