import React from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import { ALL_COMPARISON_MODES } from 'features/filters/constants';
import HumanizeFrequencyOperand from 'features/humanize/components/frequency_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';


const HumanizeFrequencyOperandContainer =({value}) => {
    return(
        <HumanizeFrequencyOperand>
        <HumanizeComparisonMode
          comparisonMode={value.comparisonMode}
          comparisonModes={ALL_COMPARISON_MODES}
          comparisonString={`${value.comparisonString}`}
          comparisonRangeMin={value.comparisonRangeMin}
          comparisonRangeMax={value.comparisonRangeMax}
        />
      </HumanizeFrequencyOperand>
    )
}

// const HumanizeFrequencyOperandContainer = ({ value }) => (
//   <HumanizeFrequencyOperand>
//     <HumanizeComparisonMode
//       comparisonMode={value.comparisonMode}
//       comparisonModes={ALL_COMPARISON_MODES}
//       comparisonString={`${value.comparisonString}`}
//       comparisonRangeMin={value.comparisonRangeMin}
//       comparisonRangeMax={value.comparisonRangeMax}
//     />
//   </HumanizeFrequencyOperand>
// );

HumanizeFrequencyOperandContainer.propTypes = {
  value: MobxTypes.observableObject.isRequired
};

export default observer(HumanizeFrequencyOperandContainer);
