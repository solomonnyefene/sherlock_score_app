import { slackChannelsPath } from 'features/alerts/routes/helpers';
import useFetch from 'fetch-suspense';
import { noop } from 'lodash/noop';

const slack = (stepData, stepProgress) => {
  const slackChannel = stepData.value.slackChannel;

  let response;
  try {
    response = useFetch(slackChannelsPath());
  } catch (fetchError) {
    if (fetchError instanceof Promise) {
      throw fetchError;
    }

    return false;
  }

  const mappedChannels = response.channels.map(channel => ({
    label: `#${channel.name}`,
    value: channel.id
  }));

  const setSlackChannel = newSlackChannel => {
    const newStepProgress = {
      ...stepData.value,
      key: "slack",
      slackChannel: newSlackChannel,
      connectionAuthorizationId: response.connection_authorization_id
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


export default {
  slack,
  email: noop
}