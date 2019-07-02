import scoresStore from 'features/score/stores/stores';

export const accountsPath = () => (
  `/scores/${scoresStore.currentScoreId}/accounts`
);

export const accountDetailPath = id => (
  `/app${accountsPath()}/${id}`
);

export const accountAdoptionsPath = id => (
  `${accountDetailPath(id)}/adoptions`
);

export const accountFrequenciesPath = id => (
  `${accountDetailPath(id)}/frequencies`
);

export const accountDaysActivePath = id => (
  `${accountDetailPath(id)}/days_active`
);
