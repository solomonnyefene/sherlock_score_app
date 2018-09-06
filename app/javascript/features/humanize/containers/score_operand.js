import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeScoreOperand from 'features/humanize/components/score_operand';

const HUMANIZEABLE_VALUES = [
  PropTypes.object,
  MobxTypes.observableObject,
];

const HumanizeScoreOperandContainer = ({ value, }) => (
  <HumanizeScoreOperand
    comparisonMode={value.comparisonMode}
    comparisonModes={ALL_COMPARISON_MODES}
    comparisonString={value.comparisonString}
    comparisonRangeMin={value.comparisonRangeMin}
    comparisonRangeMax={value.comparisonRangeMax}
  />
);

HumanizeScoreOperandContainer.propTypes = {
  value: PropTypes.oneOfType(HUMANIZEABLE_VALUES).isRequired,
};

export default observer(HumanizeScoreOperandContainer);
