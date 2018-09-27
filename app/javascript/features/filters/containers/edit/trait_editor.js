import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import TraitEditor from 'features/filters/components/edit/trait_editor';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { ALL_COMPARISON_MODES } from 'features/filters/constants/index';

const stores = {
  traitsStore: 'traitsStore',
};

@injectStores(stores)
@observer
class TraitEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {

  };

  _handleChangeTrait = ({ value }) => {
    const { filter } = this.props;

    filter.update({ property: value });
  };

  render () {
    const { filter, traitsStore } = this.props;
    const traits = traitsStore.traits.alphabetize.map(trait => ({
      value: trait.id, label: trait.name,
    }));

    return (
      <TraitEditor
        traits={traits}
        trait={filter.property}
        onChangeTrait={this._handleChangeTrait}
        dateRange={filter.dateRange}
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
