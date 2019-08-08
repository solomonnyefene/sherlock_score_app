import scoresStore from 'features/score/stores/stores';

export const activationsPath = ({ scoreId }) => (
  `/app/scores/${scoreId || scoresStore.currentScoreId}/activations`
);
