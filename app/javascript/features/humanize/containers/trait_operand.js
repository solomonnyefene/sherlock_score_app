import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { ALL_COMPARISON_MODES } from 'features/filters/constants';
import HumanizeTraitOperand from 'features/humanize/components/trait_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

@observer
class HumanizeTraitOperandContainer extends Component {
  static propTypes = {
    value: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(['user', 'group'])
  };

  static defaultProps = {
    scope: 'user'
  };

  render() {
    const { value, scope } = this.props;
     return (
      <HumanizeTraitOperand
        trait={value.property}
        negate={value.negate}
        scope={scope}
      >
         <React.Fragment>
            <HumanizeComparisonMode
              dataType={value.dataType}
              dateRange={value.dateRange}
              comparisonMode={value.comparisonMode}
              comparisonModes={ALL_COMPARISON_MODES}
              comparisonString={`${value.comparisonString}`}
              comparisonRangeMin={value.comparisonRangeMin}
              comparisonRangeMax={value.comparisonRangeMax}
            />
        </React.Fragment>
      </HumanizeTraitOperand>
    );
  }
}

export default HumanizeTraitOperandContainer;
