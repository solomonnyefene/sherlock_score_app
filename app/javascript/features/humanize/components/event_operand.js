import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { find, } from 'lodash';
import { pluralize, } from 'util/format';

const HumanizeEventOperand = (props) => {
  const {
    negate, event, events, frequencyOccurrence, frequencies,
    frequencyValue, withProperty, properties, property, comparisonModes,
    comparisonMode, comparisonString, comparisonRangeMin,
    comparisonRangeMax, firstEver,
  } = props;

  const not = negate ? ' NOT ' : '';
  const eventName = find(events, { key: event, }).label;
  const occurrence = firstEver ? 'first_ever' : frequencyOccurrence;
  const frequency = find(frequencies, { key: occurrence, }).label;
  const freqValue = firstEver ? '' : frequencyValue;
  const suffix = occurrence === 'top_percent' ? '%' : pluralize(frequencyValue, 'time');
  const freqSuffix = firstEver ? '' : suffix;
  const propertyName = find(properties, { key: property, }).label;
  const mode = find(comparisonModes, { key: comparisonMode, });
  const value = mode.comparisonString ? comparisonString : '';
  const range = mode.comparisonRange ? `${comparisonRangeMin} to ${comparisonRangeMax}` : '';
  const humanizedTrait = `with property ${propertyName} ${mode.label} ${value} ${range}`;
  const propertyDescription = withProperty ? humanizedTrait : '';
  const humanizedString = `Has ${not} done event ${eventName} ${frequency} ${freqValue} ${freqSuffix} ${propertyDescription}`.replace(/\s+/, ' ');

  return <span>{humanizedString}</span>;
};

HumanizeEventOperand.propTypes = {
  negate: PropTypes.bool.isRequired,
  event: PropTypes.string.isRequired,
  events: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencies: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
  frequencyValue: PropTypes.number.isRequired,
  withProperty: PropTypes.bool.isRequired,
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
  firstEver: PropTypes.bool.isRequired,
};

export default observer(HumanizeEventOperand);
