import currentProductStore from 'features/current_product/store';

export const alertsPath = (id = '') => (
  `/app/products/${currentProductStore.id}/alerts/${id}`
);

export const slackChannelsPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);

export const slackOauthPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);
