import scoresStore from 'features/score/stores/stores';

export const segmentsPath = ({ scope, segmentId }) => (
  `/scores/${scoresStore.currentScoreId}/${scope}s?segment=${segmentId}`
);
export const segmentPath = ({ id }) => (
  `/scores/${scoresStore.currentScoreId}/segments/${id}`
);
export const eventPath = ({ id }) => (
  `/scores/${scoresStore.currentScoreId}/activity/${id}`
);
export const usersSegmentPath = () => (
  `/scores/${scoresStore.currentScoreId}/users`
);
export const accountsSegmentPath = () => (
  `/scores/${scoresStore.currentScoreId}/accounts`
);
export const segmentsNewPath = () => segmentPath({ id: 'new' });
export const segmentsEditPath = ({ id }) => `${segmentPath({ id })}/edit`;
