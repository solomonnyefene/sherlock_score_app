import api from '../../../../../api';
import {
  hubspotConnections,
  slackChannelsPath,
  intercomTagsPath,
  segmentConnections,
} from 'features/actions/routes/helpers';
import { noop } from 'lodash/noop';
import { useQuery } from 'react-query';
import _ from 'lodash';

const slack = (stepData, stepProgress) => {
  const slackChannel = stepData.value.slackChannel;

  const fetchChannels = () => api.get(slackChannelsPath());
  const {
    data: response,
    loading,
    error,
  } = useQuery('slackChannels', fetchChannels);

  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading,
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
    const newStepProgress = {
      ...stepData.value,
      connectionAuthorizationId: response.connection_authorization_id,
      key: 'slack',
      slackChannel: newSlackChannel,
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
    slackChannel,
  };
};

const hubspot = (stepData, stepProgress) => {
  const fetchHubspot = () => api.get(hubspotConnections());
  const {
    data: response,
    loading,
    error,
  } = useQuery('hubspotConnections', fetchHubspot);
  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading,
    };
  }

  const connectionAuthorizationId =
    response.connections[0].connection_authorization_id;

  if (stepData.value.connectionAuthorizationId === connectionAuthorizationId)
    return;

  const newStepProgress = {
    ...stepData.value,
    connectionAuthorizationId,
    key: 'hubspot',
  };

  stepData.setValue(newStepProgress);
  stepProgress.setValue(true);
  return newStepProgress;
};

const segment = (stepData, stepProgress) => {
  const fetchSegment = () => api.get(segmentConnections());
  const {
    data: response,
    loading,
    error,
  } = useQuery('segmentConnections', fetchSegment, {
    enabled: false,
    retry: false,
    cacheTime: 0,
  });
  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading,
    };
  }

  const writeKey = response?.metadata?.write_key || stepData?.value?.writeKey;
  const connectionAuthorizationId =
    response.connections[0]?.connection_authorization_id;

  if (
    stepData.value.connectionAuthorizationId === connectionAuthorizationId &&
    stepData.value?.writeKey === writeKey
  )
    return;

  const newStepData = {
    ...stepData.value,
    connectionAuthorizationId,
    writeKey,
    // key: 'segment',
  };

  stepData.setValue(newStepData);
  stepProgress.setValue(true);
  return newStepData;
};

const copper = (stepData, stepProgress) => {
  const fetchCopper = () => api.get(CopperConnections());
  const {
    data: response,
    loading,
    error,
  } = useQuery('copperConnections', fetchCopper, {
    enabled: false,
    retry: false,
    cacheTime: 0,
  });
  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading,
    };
  }

  const writeKey = response?.metadata?.write_key || stepData?.value?.writeKey;
  const connectionAuthorizationId =
    response.connections[0]?.connection_authorization_id;

  if (
    stepData.value.connectionAuthorizationId === connectionAuthorizationId &&
    stepData.value?.writeKey === writeKey
  )
    return;

  const newStepData = {
    ...stepData.value,
    connectionAuthorizationId,
    writeKey,
    // key: 'segment',
  };

  stepData.setValue(newStepData);
  stepProgress.setValue(true);
  return newStepData;
};

const intercom = (stepData, stepProgress) => {
  const intercom_tag_ids =
    (stepData.value.detail ? stepData.value.detail.intercom_tag_ids : []) || [];
  const fetchTags = () => api.get(intercomTagsPath());
  const {
    data: response,
    loading,
    error,
  } = useQuery('intercomTagsPath', fetchTags);

  if (error || loading || !response) {
    return {
      isEmpty: true,
      isError: error,
      isLoading: loading,
    };
  }

  if (!response.hasOwnProperty('tags')) {
    return {
      isError: true,
    };
  }

  var mappedTags = response.tags.map((tag) => ({
    label: `#${tag.name}`,
    value: tag.id,
  }));
  const connection_authorization_id = response.connection_authorization_id;

  const setTags = (newTag) => {
    var tag_ids = intercom_tag_ids || [];

    tag_ids.push(newTag.value);
    const setStepData = {
      mappedTags: mappedTags,
      ...stepData.value,
      connection_authorization_id: connection_authorization_id,
      key: 'intercom',
      detail: {
        mappedTags: mappedTags,
        connection_authorization_id: connection_authorization_id,
        ...stepData.value.detail,
        intercom_tag_ids: tag_ids,
      },
    };
    stepData.setValue(setStepData);
    stepProgress.setValue(true);
  };

  const removeTag = (tag_id) => {
    var tag_ids = intercom_tag_ids || [];
    var index = tag_ids.indexOf(tag_id);
    if (index !== -1) {
      tag_ids.splice(index, 1);
    }

    const setStepData = {
      ...stepData.value,
      connection_authorization_id: connection_authorization_id,
      key: 'intercom',
      detail: {
        connection_authorization_id: connection_authorization_id,
        ...stepData.value.detail,
        intercom_tag_ids: tag_ids,
      },
    };
    stepData.setValue(setStepData);
    stepProgress.setValue(true);
  };
  const createTag = (tag_name) => {
    var tag_ids = intercom_tag_ids || [];
    api.post(intercomTagsPath(), { tag_name: tag_name }).then((response) => {
      var newMappedTags = response.tags.map((tag) => ({
        label: `#${tag.name}`,
        value: tag.id,
      }));
      var new_id = response.new_tag.id;
      tag_ids.push(new_id);
      const setStepData = {
        ...stepData.value,
        mappedTags: newMappedTags,
        connection_authorization_id: connection_authorization_id,
        key: 'intercom',
        detail: {
          ...stepData.value.detail,
          mappedTags: newMappedTags,
          connection_authorization_id: connection_authorization_id,
          intercom_tag_ids: tag_ids,
        },
      };
      stepData.setValue(setStepData);
      stepProgress.setValue(true);
    });
  };

  return {
    mappedTags,
    setTags,
    removeTag,
    createTag,
    intercom_tag_ids,
  };
};

export default {
  email: noop,
  hubspot,
  slack,
  intercom,
  segment,
  copper,
  webhook: noop,
};
