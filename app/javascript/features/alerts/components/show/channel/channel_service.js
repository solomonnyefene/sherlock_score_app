import { slackChannelsPath } from 'features/alerts/routes/helpers';
import useFetch, { method } from 'util/hooks/use_fetch';
import { noop } from 'lodash/noop';

const slack = (stepData, stepProgress) => {
  const slackChannel = stepData.value.slackChannel;
  const [response, isLoading, isError] = useFetch({
    method: method.GET,
    url: slackChannelsPath(),
  });

  if (isError || isLoading || !response) {
    return {
      isError,
      isLoading,
      isEmpty: true,
    };
  }

  if (!response.hasOwnProperty('channels')) {
    return {
      isError: true,
    };
  }

  const mappedChannels = response.channels.map((channel) => ({
    label: `#${channel.name}`,
    value: channel.id,
  }));

  const setSlackChannel = (newSlackChannel) => {
    const newStepData = {
      ...stepData.value,
      key: 'slack',
      slackChannel: newSlackChannel,
      connectionAuthorizationId: response.connection_authorization_id,
    };

    stepData.setValue(newStepData);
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
    setSlackChannel,
  };
};

export default {
  slack,
  email: noop,
};
