import scoresStore from 'features/score/stores/stores';

export const usersPath = () => (
  `/scores/${scoresStore.currentScoreId}/users`
);

export const userDetailPath = id => (
  `/app${usersPath()}/${id}`
);

export const userAdoptionsPath = id => (
  `${userDetailPath(id)}/adoptions`
);

export const userFrequenciesPath = id => (
  `${userDetailPath(id)}/frequencies`
);
