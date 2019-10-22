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

export const viewPath = ({
  active,
  scope,
  segmentId,
  segmentationTraitId,
  segmentationTraitValueId
}) => {
  const base = `/app/scores/${scoresStore.currentScoreId}/${scope}s?`;
  const query = {
    segmentation_trait_id: segmentationTraitId,
    segmentation_trait_value_id: segmentationTraitValueId,
  };

  if (segmentId) {
    query.segment = segmentId;
  }

  if (active) {
    query.active = 'true';
  }

  return `${base}${qs.stringify(query)}`;
};
