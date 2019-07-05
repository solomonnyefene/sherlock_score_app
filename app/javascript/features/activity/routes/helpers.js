import scoresStore from 'features/score/stores/stores';

export const activityPath = () => (
  `/scores/${scoresStore.currentScoreId}/activity/`
);

export const activityDetailPath = ({ id, lookback }) => (
  `/app${activityPath()}${id}?lookback=${lookback}`
);

export const eventsDetailPath = ({ lookback, scope }) => (
  `/app/scores/${scoresStore.currentScoreId}/events?lookback=${lookback}&scope=${scope}&by=total_users`
);

export const eventNamesPath = () => `/app/scores/${scoresStore.currentScoreId}/event_names`

export const adoptionPath = ({ lookback, id }) => (`/app/scores/${scoresStore.currentScoreId}/activity/${id}/adoption?lookback=${lookback}`)
