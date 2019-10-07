import PropTypes from 'prop-types';
import React from 'react';
import { find } from 'lodash';

import { FREQUENCIES } from 'features/filters/constants/index';
import { pluralize } from 'util/format';

// Public: Convert a filter object into a friendly string.
//
// value - The Object representing the filter we want to render:
//         :criteria            - The String for the event name.
//         :frequencyOccurrence - The String of the frequency of the event,
//                                eg. more_than, less_than.
//         :frequencyValue      - The Integer for the event count.
//         :period              - The Object representing the interval to
//                                use when calculating the frequency.
//
// Return React.Node

const HumanizeAccountCriteriaOperand = ({
  value: { event, frequency_occurrence, frequency_value, date_range },
  scope
}) => {
  const frequency = find(FREQUENCIES, { value: frequency_occurrence });
  const userType = scope === 'account' ? 'Account' : 'User';

  return (
    <Summary>
      {userType} has done <Value>{event}</Value> {frequency && frequency.label}{' '}
      <Value>
        {frequency_value} {pluralize(frequency_value, 'time')}
      </Value>{' '}
      {date_range && date_range.preset}
    </Summary>
  );
};

const Summary = props => <span css={{ color: '#4d556a' }} {...props} />;
const Value = props => <strong {...props} />;

HumanizeAccountCriteriaOperand.propTypes = {
  value: PropTypes.object.isRequired
};

export default HumanizeAccountCriteriaOperand;
