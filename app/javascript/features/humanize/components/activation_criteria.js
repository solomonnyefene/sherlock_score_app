import React from 'react';
import PropTypes from 'prop-types';
import { find } from 'lodash';
import { pluralize } from 'util/format';

import Humanize from '../containers/humanize';

const HumanizeAccountCriteriaOperand = props => {
  const {
    criteria,
    frequencyOccurrence,
    frequencies,
    frequencyValue,
    period
  } = props;
  const frequency = find(frequencies, { value: frequencyOccurrence }).label;
  const suffix = pluralize(frequencyValue, 'time');

  return (
    <Summary>
      Account has done <Value>{criteria}</Value> {frequency}{' '}
      <Value>
        {frequencyValue} {suffix}
      </Value>{' '}
      <Humanize type="period" value={period} scope="user" />
    </Summary>
  );
};

const Summary = props => (
  <span
    css={{ fontFamily: "'Proxima Nova', 'Lato', sans-serif", color: '#4d556a' }}
    {...props}
  />
);

const Value = props => (
  <span
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      fontWeight: 'bold',
      color: '#4d556a'
    }}
    {...props}
  />
);

HumanizeAccountCriteriaOperand.propTypes = {
  event: PropTypes.string.isRequired,
  negate: PropTypes.bool,
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencies: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired,
  frequencyValue: PropTypes.number.isRequired,
  firstEver: PropTypes.bool
};

HumanizeAccountCriteriaOperand.defaultProps = {
  negate: false,
  firstEver: false
};

export default HumanizeAccountCriteriaOperand;
