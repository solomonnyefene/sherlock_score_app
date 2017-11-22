const ScoreOverTime = {
  options: {
    limit: 10000
  },
  formatter: ({ data = [], metadata }) => {
    const { scores = [] } = data[0] || {};
    const { buckets = [] } = metadata;

    return {
      data: buckets.map(({ name, start, end }, index) => {
        return { name, start, end, value: scores[index] };
      })
    };
  }
};

export default ScoreOverTime;
