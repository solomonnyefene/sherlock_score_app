import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
// import { EVENTS, TRAITS, } from 'constants/index';
import { FREQUENCIES, ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeEventOperand from 'features/humanize/components/event_operand';

const HUMANIZEABLE_VALUES = [
  PropTypes.object,
  MobxTypes.observableObject,
];

// Todo: load in events/traits from store
const HumanizeEventOperandContainer = ({ value, }) => (
  <HumanizeEventOperand
    negate={value.negate}
    event={value.event}
    events={[]}
    frequencyOccurrence={value.frequencyOccurrence}
    frequencies={FREQUENCIES}
    frequencyValue={value.frequencyValue}
    withProperty={value.withProperty}
    firstEver={value.firstEver}
    property={value.property}
    properties={[]}
    comparisonMode={value.comparisonMode}
    comparisonModes={ALL_COMPARISON_MODES}
    comparisonString={value.comparisonString}
    comparisonRangeMin={value.comparisonRangeMin}
    comparisonRangeMax={value.comparisonRangeMax}
  />
);

HumanizeEventOperandContainer.propTypes = {
  value: PropTypes.oneOfType(HUMANIZEABLE_VALUES).isRequired,
};

export default observer(HumanizeEventOperandContainer);
