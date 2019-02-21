import React from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeActivationRateOperand from 'features/humanize/components/activation_rate_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

const HumanizeActivationRateOperandContainer = ({ value, }) => (
  <HumanizeActivationRateOperand>
    <HumanizeComparisonMode
      comparisonMode={value.comparisonMode}
      comparisonModes={ALL_COMPARISON_MODES}
      comparisonString={`${value.comparisonString}`}
      comparisonRangeMin={value.comparisonRangeMin}
      comparisonRangeMax={value.comparisonRangeMax}
    />
  </HumanizeActivationRateOperand>
);

HumanizeActivationRateOperandContainer.propTypes = {
  value: MobxTypes.observableObject.isRequired,
};

export default observer(HumanizeActivationRateOperandContainer);
