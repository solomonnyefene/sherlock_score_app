import React from 'react';
import PropTypes from 'prop-types';

import ChartBar from 'features/activation/components/details/chart_bar';

const barColors = [
  '#CD1F20',
  '#F5A623',
  '#F8DA54',
  '#5D29B2',
  '#8E5DF4',
  '#043793',
  '#2984ED',
  '#35B5BE',
  '#4FDFE7 ',
  '#14CC84'
];

const BarChart = ({ criteria, total, containerStyle }) => {
  const findBiggerValue = data =>
    data.reduce(
      (max, item) => (item.value > max ? item.value : max),
      data[0].value
    );

  const getPercentage = (value, total) => (value * 100) / total;

  const handleBarColor = (length, index) => {
    if (length - 1 === index) {
      return barColors[9];
    }

    return barColors[index];
  };

  const handleBarHeight = (data, index) => {
    const selectedBar = data[index].value;
    const biggerBarHeight = findBiggerValue(data);

    const percentage = getPercentage(selectedBar, biggerBarHeight);
    const percentageValue =
      percentage + 20 <= 100 ? percentage + 20 : percentage;

    return percentageValue;
  };

  console.log(criteria, 'bar');

  return (
    <Container style={containerStyle}>
      {criteria.map(({ percentage, value, id }, index) => (
        <ChartBar
          style={{ marginRight: index === criteria.length - 1 ? '0' : '10px' }}
          key={id}
          color={handleBarColor(criteria.length, index)}
          percentage={percentage}
          accountValue={value}
          height={handleBarHeight(criteria, index)}
          total={total}
        />
      ))}
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end'
    }}
    {...props}
  />
);

BarChart.propTypes = {
  criteria: PropTypes.arrayOf(PropTypes.object).isRequired
};

export default BarChart;
