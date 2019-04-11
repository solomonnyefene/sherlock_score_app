import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeTrendOperand from 'features/humanize/components/trend_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

const HumanizeTrendOperandContainer = ({ value, }) => (
  <HumanizeTrendOperand negate={value.negate} compareTo={value.compareTo}>
    <HumanizeComparisonMode
      comparisonMode={value.comparisonMode}
      comparisonModes={ALL_COMPARISON_MODES}
      comparisonString={`${value.comparisonString}`}
      comparisonRangeMin={value.comparisonRangeMin}
      comparisonRangeMax={value.comparisonRangeMax}
    />
  </HumanizeTrendOperand>
);

HumanizeTrendOperandContainer.propTypes = {
  value: MobxTypes.observableObject.isRequired,
};

export default observer(HumanizeTrendOperandContainer);
