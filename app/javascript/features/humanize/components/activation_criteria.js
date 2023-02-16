import PropTypes from 'prop-types';
import React from 'react';
import { find } from 'lodash';

import { ALL_COMPARISON_MODES } from 'features/filters/constants';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';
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
const HumanizeEvent = ({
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

const HumanizeTrait = ({ value, scope }) => {
  const userType = scope === 'user' ? 'User ' : 'Account';

  const DID = 'has trait ';
  const NOT = 'does not have trait ';

  return (
    <Summary>
      {userType} {value.negate ? NOT : DID}
      <Value>{value.property} </Value>
      <HumanizeComparisonMode
        comparisonMode={value.comparison_mode}
        comparisonModes={ALL_COMPARISON_MODES}
        comparisonString={`${value.comparison_string}`}
        comparisonRangeMin={value.comparison_range_min}
        comparisonRangeMax={value.comparison_range_max}
      />
    </Summary>
  );
};

const HumanizeFrequency = ({value, scope}) => {
  console.log("VALUE", value);
  console.log("SCOPE", scope);
  return<Summary>
    <Value>Frequency</Value>
  </Summary>
};
const HumanizeGroupTrait= ({value, scope}) => {
  console.log("VALUE", value);
  console.log("SCOPE", scope);
  return<Summary>
    <Value>Frequency</Value>
  </Summary>
};

const HumanizeSignedUpAt = ({ value, scope }) => {
  const userType = scope === 'user' ? 'User ' : 'Account';

  return (
    <Summary>
      {userType} has {value.date_range && value.date_range.preset}{' '}
      <Value>signed up</Value>
    </Summary>
  );
};

const HumanizeLastActive = ({ scope, value }) => {
  const userType = scope === 'user' ? 'User ' : 'Account';

  return (
    <Summary>
      {userType} {value.date_range && value.date_range.preset}{' '}
      <Value>last active</Value>
    </Summary>
  );
};

const HumanizeCount = ({ value, scope }) => {
  const userType = scope === 'user' ? 'User ' : 'Account';

  return (
    <Summary>
      {userType} has
      <Value> {value.ambit} </Value>
      users{' '}
      <HumanizeComparisonMode
        comparisonMode={value.comparison_mode}
        comparisonModes={ALL_COMPARISON_MODES}
        comparisonString={`${value.comparison_string}`}
        comparisonRangeMin={value.comparison_range_min}
        comparisonRangeMax={value.comparison_range_max}
      />
    </Summary>
  );
};

const TYPE_MAP = {
  event: HumanizeEvent,
  property: HumanizeTrait,
  signed_up_at: HumanizeSignedUpAt,
  last_active: HumanizeLastActive,
  count: HumanizeCount,
  group_trait: HumanizeGroupTrait,
  frequency: HumanizeFrequency,
};



const HumanizeAccountCriteriaOperand = ({ value, scope }) => {
  console.log("VALUE", value);
  const Humanizer = TYPE_MAP[value.type];

  return <Humanizer value={value} scope={scope} />;
};

const Summary = props => (
  <span css={{ color: '#4d556a', width: '70%' }} {...props} />
);
const Value = props => <strong {...props} />;

HumanizeAccountCriteriaOperand.propTypes = {
  value: PropTypes.object.isRequired
};

export default HumanizeAccountCriteriaOperand;
