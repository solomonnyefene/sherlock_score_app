import isNil from 'lodash/isNil';
import scoresStore from 'features/score/stores/stores';

export const breakdownPath = ({ scope, order, by, limit, offset, lookback, segmentId }) => {
  const scoreId = scoresStore.currentScoreId;
  const scopeName = scope === 'group' ? 'account' : scope;

  let url = `/app/scores/${scoreId}/${scopeName}s-breakdown`;
  url += `?order=${order}&by=${by}&limit=${limit}&offset=${offset}&lookback=${lookback}`;

  if (!isNil(segmentId)) {
    url += `&segment=${segmentId}`;
  }

  return url;
};
