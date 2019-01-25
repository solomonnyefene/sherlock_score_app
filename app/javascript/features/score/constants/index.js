export const DEFAULT_FILTER = {
  type: 'and',
  operands: [],
};

export const NEW_SCORE_ATTRIBUTES = {
  name: 'New score profile',
  config: {
    lookback: 604800000,
    event_weights: [],
  },
  filter: null
};
