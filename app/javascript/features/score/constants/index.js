export const DEFAULT_FILTER = {
  type: 'and',
  operands: [],
};

export const buildDefaultConfig = event => ({
  lookback: 604800000,
  event_weights: [
    {
      filter: {
        type: 'event',
        event
      },
      weight: 1,
    }
  ],
});
