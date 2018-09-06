import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { find, } from 'lodash';

const HumanizeTraitOperand = (props) => {
  const {
    negate, properties, property, comparisonModes, comparisonMode,
    comparisonString, comparisonRangeMin, comparisonRangeMax,
  } = props;
  const not = negate ? 'Does NOT have ' : 'Has ';
  const propertyName = find(properties, { key: property, }).label;
  const mode = find(comparisonModes, { key: comparisonMode, });
  const value = mode.comparisonString ? comparisonString : '';
  const range = mode.comparisonRange ? `${comparisonRangeMin} to ${comparisonRangeMax}` : '';
  const humanizedString = `${not} trait ${propertyName} ${mode.label} ${value} ${range}`.replace(/\s+/, ' ');

  return <span>{humanizedString}</span>;
};

HumanizeTraitOperand.propTypes = {
  negate: PropTypes.bool.isRequired,
  property: PropTypes.string.isRequired,
  properties: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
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
};

export default observer(HumanizeTraitOperand);
