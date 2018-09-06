import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
// import { TRAITS, } from 'constants/index';
import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeTraitOperand from 'features/humanize/components/trait_operand';

const HUMANIZEABLE_VALUES = [
  PropTypes.object,
  MobxTypes.observableObject,
];

// TODO: Load in traits from store
const HumanizeTraitOperandContainer = ({ value, }) => (
  <HumanizeTraitOperand
    negate={value.negate}
    property={value.property}
    properties={TRAITS}
    comparisonMode={value.comparisonMode}
    comparisonModes={ALL_COMPARISON_MODES}
    comparisonString={value.comparisonString}
    comparisonRangeMin={value.comparisonRangeMin}
    comparisonRangeMax={value.comparisonRangeMax}
  />
);

HumanizeTraitOperandContainer.propTypes = {
  value: PropTypes.oneOfType(HUMANIZEABLE_VALUES).isRequired,
};

export default observer(HumanizeTraitOperandContainer);
