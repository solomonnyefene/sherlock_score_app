import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { ALL_COMPARISON_MODES, } from 'features/filters/constants';
import HumanizeTraitOperand from 'features/humanize/components/trait_operand';
import HumanizeComparisonMode from 'features/humanize/components/comparison_mode';

const stores = {
  traitsStore: 'traitsStore',
};

@injectStores(stores)
@observer
class HumanizeTraitOperandContainer extends Component {
  static propTypes = {
    traitsStore: MobxTypes.observableObject.isRequired,
    value: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(['user', 'group']),
  };

  static defaultProps = {
    scope: 'user',
  };

  render () {
    const { value, traitsStore, scope } = this.props;
    const trait = traitsStore.traits.get(value.property);

    return (
      <HumanizeTraitOperand trait={trait.name} negate={value.negate} scope={scope}>
        <HumanizeComparisonMode
          comparisonMode={value.comparisonMode}
          comparisonModes={ALL_COMPARISON_MODES}
          comparisonString={`${value.comparisonString}`}
          comparisonRangeMin={value.comparisonRangeMin}
          comparisonRangeMax={value.comparisonRangeMax}
        />
      </HumanizeTraitOperand>
    );
  }
}

export default HumanizeTraitOperandContainer;
