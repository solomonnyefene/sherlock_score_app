import currentProductStore from 'features/current_product/store';

export const alertsPath = (id = '') => (
  `/app/products/${currentProductStore.id}/alerts/${id}`
);

export const activationsCreate = (score_id) =>
  `/scores/${score_id}/users/activation`;

export const alertsPreviewPath = () => (
  `/app/products/${currentProductStore.id}/alerts/preview`
);

export const slackChannelsPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);

export const getActivationsByScoreId = score_id =>
         `/app/scores/${score_id}/activations`;

export const slackOauthPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);
