import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { ALL_COMPARISON_MODES } from 'features/filters/constants';
import HumanizeGroupTraitOperand from 'features/humanize/components/group_trait_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

@observer
class HumanizeGroupTraitOperandContainer extends Component {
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
      <HumanizeGroupTraitOperand
        trait={value.property}
        negate={value.negate}
        scope={scope}
      >
        <HumanizeComparisonMode
          comparisonMode={value.comparisonMode}
          comparisonModes={ALL_COMPARISON_MODES}
          comparisonString={`${value.comparisonString}`}
          comparisonRangeMin={value.comparisonRangeMin}
          comparisonRangeMax={value.comparisonRangeMax}
        />
      </HumanizeGroupTraitOperand>
    );
  }
}

export default HumanizeGroupTraitOperandContainer;
