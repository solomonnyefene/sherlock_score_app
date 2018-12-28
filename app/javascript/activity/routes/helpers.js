import scoresStore from 'features/score/stores/stores';

export const activityPath = () => (
  `/scores/${scoresStore.currentScoreId}/activity/`
);

export const activityDetailPath = ({ id, lookback }) => (
  `/app/scores/${scoresStore.currentScoreId}/activity/${id}?lookback=${lookback}`
);
