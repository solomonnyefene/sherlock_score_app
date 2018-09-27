import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeScoreOperand from 'features/humanize/components/score_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

const HumanizeScoreOperandContainer = ({ value, }) => (
  <HumanizeScoreOperand>
    <HumanizeComparisonMode
      comparisonMode={value.comparisonMode}
      comparisonModes={ALL_COMPARISON_MODES}
      comparisonString={`${value.comparisonString}`}
      comparisonRangeMin={value.comparisonRangeMin}
      comparisonRangeMax={value.comparisonRangeMax}
    />
  </HumanizeScoreOperand>
);

HumanizeScoreOperandContainer.propTypes = {
  value: MobxTypes.observableObject.isRequired,
};

export default observer(HumanizeScoreOperandContainer);
