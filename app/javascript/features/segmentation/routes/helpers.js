import scoresStore from 'features/score/stores/stores';

export const segmentation = () => (
  `/scores/${scoresStore.currentScoreId}/accounts`
);
