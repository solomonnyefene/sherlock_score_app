import scoresStore from 'features/score/stores/stores';

export const segmentationPath = ({ scope, trait, active, segment }) => (
  `/app/scores/${scoresStore.currentScoreId}/segmentation?scope=${scope}&trait_id=${trait}&segment_id=${segment}&${active ? 'active=true' : ''}`
);
