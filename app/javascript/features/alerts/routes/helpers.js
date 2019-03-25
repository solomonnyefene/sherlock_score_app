import currentProductStore from 'features/current_product/store';

export const alertsPath = () => (
  `/app/products/${currentProductStore.id}/alerts`
);
