import scoresStore from 'features/score/stores/stores';

export const segmentationPath = ({ scope, trait, active }) => (
  `/app/scores/${scoresStore.currentScoreId}/segmentation?scope=${scope}&trait_id=${trait}&${active ? 'active=true' : ''}`
);
