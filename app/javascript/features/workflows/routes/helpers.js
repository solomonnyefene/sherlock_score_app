import currentProductStore from 'features/current_product/store';

export const workflowsPath = (id = '') =>
  `/app/products/${currentProductStore.id}/workflows${id && '/' + id}`;

export const activationsCreate = scoreId => `/scores/${scoreId}/edit`;

export const alertsPreviewPath = () =>
  `/app/products/${currentProductStore.id}/workflow_preview`;

export const slackChannelsPath = () =>
  `/app/products/${currentProductStore.id}/slack/channels`;

export const getActivationsByScoreId = scoreId =>
  `/app/scores/${scoreId}/activations`;

export const slackOauthPath = () =>
  `/app/products/${currentProductStore.id}/slack/channels`;
