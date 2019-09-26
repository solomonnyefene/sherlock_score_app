import scoresStore from 'features/score/stores/stores';

export const breakdownPath = ({
  scope,
  order,
  by,
  limit,
  offset,
  lookback,
  segmentId
}) => {
  const scoreId = scoresStore.currentScoreId;
  const scopeName = scope === 'group' ? 'account' : scope;

  let url = `/app/scores/${scoreId}/events?order=${order}&by=${by}`;
  url += `&limit=${limit}&offset=${offset}&lookback=${lookback}`;

  if (segmentId) {
    url +=
      segmentId === -1
        ? '&active_users=true'
        : `&${scopeName}_segment=${segmentId}`;
  }

  return url;
};
