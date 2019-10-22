import qs from 'qs';
import scoresStore from 'features/score/stores/stores';

export const segmentationPath = ({ scope, trait, active, segment, limit }) => {
  const base = `/app/scores/${scoresStore.currentScoreId}/segmentation?`;
  const query = {
    scope,
    trait_id: trait,
    segment_id: segment || 0,
    active: Boolean(active),
    limit: limit || 10,
  };

  return `${base}${qs.stringify(query)}`;
};

export const viewPath = ({ scope, segmentation_trait_id, segmentation_trait_value_id }) => {
  const base = `/app/scores/${scoresStore.currentScoreId}/${scope}s?`;
  const query = {
    segmentation_trait_id,
    segmentation_trait_value_id,
  };

  return `${base}${qs.stringify(query)}`;
};
