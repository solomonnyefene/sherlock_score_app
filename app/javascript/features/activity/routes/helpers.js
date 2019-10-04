import scoresStore from 'features/score/stores/stores';

export const activityPath = () =>
  `/scores/${scoresStore.currentScoreId}/events/`;

export const activityDetailPath = ({ id, lookback }) =>
  `/app/scores/${scoresStore.currentScoreId}/activity/${id}?lookback=${lookback}`;

export const eventNamesPath = () =>
  `/app/scores/${scoresStore.currentScoreId}/event_names`;

export const adoptionPath = ({ lookback, id }) =>
  `/app/scores/${
    scoresStore.currentScoreId
  }/activity/${id}/adoption?lookback=${lookback}`;
