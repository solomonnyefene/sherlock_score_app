import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, curry, } from 'lodash';
import TraitEditor from 'features/filters/components/edit/trait_editor';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { ALL_COMPARISON_MODES, DEFAULT_SCOPE, SCOPES, } from 'features/filters/constants/index';

const stores = {
  traitsStore: 'traitsStore',
};

@injectStores(stores)
@observer
class TraitEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
  };

  _handleUpdate = (key, { value }) => {
    const { filter } = this.props;

    filter.update({ [key]: value });
  };

  render () {
    const { filter, traitsStore, scope } = this.props;
    const curriedUpdate = curry(this._handleUpdate);
    const traits = traitsStore.traits.alphabetize
    const scopedTraits = traits.filter(item => item.scope === scope)
    const traitOptions = scopedTraits.map(trait => ({
      value: trait.id, label: trait.name,
    }));

    return (
      <TraitEditor
        traits={traitOptions}
        trait={filter.property}
        negate={filter.negate}
        onChangeTrait={curriedUpdate('property')}
        onChangeNegate={curriedUpdate('negate')}
      >
        <ComparisonEditor
          filter={filter}
          options={ALL_COMPARISON_MODES}
        />
      </TraitEditor>
    );
  }
}

export default TraitEditorContainer;
