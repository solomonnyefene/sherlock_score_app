import scoresStore from 'features/score/stores/stores';

export const eventOvertime = ({ scope, entityId, eventId }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/${scope}/${entityId}/events/${eventId}`;
};
