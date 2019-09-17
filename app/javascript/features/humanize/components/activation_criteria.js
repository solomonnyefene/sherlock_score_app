import React from 'react';
import PropTypes from 'prop-types';
import { find } from 'lodash';
import { pluralize } from 'util/format';

import { FREQUENCIES } from 'features/filters/constants/index';
import Humanize from '../containers/humanize';

const HumanizeAccountCriteriaOperand = ({ value }) => {
  const { criteria, frequencyOccurrence, frequencyValue, period } = value;

  const frequency = find(FREQUENCIES, { value: frequencyOccurrence }).label;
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
  value: PropTypes.object.isRequired
};

export default HumanizeAccountCriteriaOperand;
