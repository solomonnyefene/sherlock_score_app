import useFetch, { method } from 'util/hooks/use_fetch';
import {
  hubspotConnections,
  slackChannelsPath
} from 'features/workflows/routes/helpers';
import { noop } from 'lodash/noop';

const slack = (stepData, stepProgress) => {
  const slackChannel = stepData.value.slackChannel;
  const [response, isLoading, isError] = useFetch({
    method: method.GET,
    url: slackChannelsPath()
  });

  if (isError || isLoading || !response) {
    return {
      isEmpty: true,
      isError,
      isLoading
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
    slackChannel,
    setSlackChannel
  };
};

const hubspot = (stepData, stepProgress) => {
  const [response, isLoading, isError] = useFetch({
    method: method.GET,
    url: hubspotConnections()
  });

  if (isError || isLoading || !response) {
    return {
      isEmpty: true,
      isError,
      isLoading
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
