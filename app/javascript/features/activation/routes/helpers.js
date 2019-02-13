import scoresStore from 'features/score/stores/stores';

export const activationsPath = () => (
  `/app/scores/${scoresStore.currentScoreId}/activations`
);
