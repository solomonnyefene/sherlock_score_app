import currentProductStore from 'features/current_product/store';

export const alertsPath = () => (
  `/app/products/${currentProductStore.id}/alerts`
);

export const slackChannelsPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);

export const slackOauthPath = () => (
  `/app/products/${currentProductStore.id}/slack/channels`
);
