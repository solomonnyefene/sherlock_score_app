import currentProductStore from 'features/current_product/store';

export const activationsCreate = (scoreId) => `/scores/${scoreId}/edit`;
export const getActivationsByScoreId = (scoreId) =>
  `/app/scores/${scoreId}/activations`;
export const hubspotConnections = () =>
  `/products/${currentProductStore.id}/connection_authorizations/hubspot`;
export const segmentConnections = () =>
  `/products/${currentProductStore.id}/connection_authorizations/segment`;
export const intercomTagsPath = () =>
  `/app/products/${currentProductStore.id}/intercom_tags`;
export const previewPath = () =>
  `/app/products/${currentProductStore.id}/workflow_preview`;
export const slackChannelsPath = () =>
  `/app/products/${currentProductStore.id}/slack/channels`;
export const slackOauthPath = () =>
  `/app/products/${currentProductStore.id}/slack/channels`;
export const webhookTestPath = () =>
  `/app/products/${currentProductStore.id}/webhook_preview`;
export const actionsPath = (id = '') =>
  `/app/products/${currentProductStore.id}/workflows${id && '/' + id}`;
export const connectionsPath = () =>
  `/products/${currentProductStore.id}/connection_authorizations`;
