const SegmentOverTime = {
  options: {
    limit: 10000
  },
  formatter: ({ data: [{ counts }], metadata }) => ({
    data: metadata.buckets.map(({ name, start, end }, index) => {
      return { name, start, end, value: counts[index] };
    }),
    metadata
  })
};

export default SegmentOverTime;
