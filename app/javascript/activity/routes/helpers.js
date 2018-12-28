import scoresStore from 'features/score/stores/stores';

export const activityPath = () => (
  `/scores/${scoresStore.currentScoreId}/activity/`
);
