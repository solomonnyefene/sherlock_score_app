import scoresStore from 'features/score/stores/stores';

export const scoresPath = (scoreId) => (
  `/app/scores/${scoreId || scoresStore.currentScoreId}`
);
