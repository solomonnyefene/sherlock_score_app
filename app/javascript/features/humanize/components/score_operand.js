import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { find, } from 'lodash';

const HumanizeScoreOperand = (props) => {
  const {
    comparisonMode, comparisonModes, comparisonString, comparisonRangeMin, comparisonRangeMax,
  } = props;
  const mode = find(comparisonModes, { key: comparisonMode, });
  const value = mode.comparisonString ? comparisonString : '';
  const range = mode.comparisonRange ? `${comparisonRangeMin} to ${comparisonRangeMax}` : '';
  const humanizedString = `Has score ${mode.label} ${value} ${range}`.replace(/\s+/, ' ');

  return <span>{humanizedString}</span>;
};

HumanizeScoreOperand.propTypes = {
  comparisonMode: PropTypes.string.isRequired,
  comparisonModes: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    comparisonString: PropTypes.bool.isRequired,
    comparisonRange: PropTypes.bool.isRequired,
  })).isRequired,
  comparisonString: PropTypes.string.isRequired,
  comparisonRangeMin: PropTypes.number.isRequired,
  comparisonRangeMax: PropTypes.number.isRequired,
  firstEver: PropTypes.bool.isRequired,
};

export default observer(HumanizeScoreOperand);
