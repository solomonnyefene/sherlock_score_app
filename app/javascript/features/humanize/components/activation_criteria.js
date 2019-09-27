import PropTypes from 'prop-types';
import React from 'react';
import { find } from 'lodash';

import Humanize from '../containers/humanize';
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
  value: { criteria, frequencyOccurrence, frequencyValue, period }
}) => {
  const frequency = find(FREQUENCIES, { value: frequencyOccurrence }).label;

  return (
    <Summary>
      Account has done <Value>{criteria}</Value> {frequency}{' '}
      <Value>
        {frequencyValue} {pluralize(frequencyValue, 'time')}
      </Value>{' '}
      <Humanize type='period' value={period} scope='user' />
    </Summary>
  );
};

const Summary = props => <span css={{ color: '#4d556a' }} {...props} />;
const Value = props => <strong {...props} />;

HumanizeAccountCriteriaOperand.propTypes = {
  value: PropTypes.object.isRequired
};

export default HumanizeAccountCriteriaOperand;
