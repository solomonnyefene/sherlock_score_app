import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import curry from 'lodash/curry';
import startsWith from 'lodash/startsWith';

import api from 'api';
import { injectStores } from 'lib/stores';
import TraitEditor from 'features/filters/components/edit/trait_editor';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants/index';

const stores = {
  traitsStore: 'traitsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class TraitEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
  };

  _handleUpdate = (key, { value }) => {
    const { filter } = this.props;

    filter.update({ [key]: value });
  };

  search = (query) => {
    const trait = window.encodeURIComponent(this.props.filter.property);
    const { scope } = this.props;
    const { currentScoreId } = this.props.scoresStore;
    const escapedQuery = window.encodeURIComponent(query || '');
    const url = `/app/scores/${currentScoreId}/traits/${trait}/${escapedQuery}?scope=${scope}`;

    return api.get(url).then(
      (response) => (response && response.results) || [],
      () => []
    );
  };

  render() {
    const { filter, traitsStore, scope } = this.props;
    const curriedUpdate = curry(this._handleUpdate);
    const traits = traitsStore.traits.alphabetize;
    const scopedTraits = traits.filter((item) => item.scope === scope);

    const traitOptions = scopedTraits
      .filter(({ name, data_type }) => !startsWith(name, 'sherlock_'))
      .map(({ name, data_type }) => ({
        value: name,
        label: name,
        data_type: data_type,
      }));

    const dataType = traitOptions.filter(
      (item) => item.value === filter.property
    )[0].data_type;

    return (
      <TraitEditor
        traits={traitOptions}
        trait={filter.property}
        negate={filter.negate}
        onChangeTrait={curriedUpdate('property')}
        onChangeNegate={curriedUpdate('negate')}
      >
        <ComparisonEditor
          getSuggestions={this.search}
          dataType={dataType}
          filter={filter}
        />
      </TraitEditor>
    );
  }
}

export default TraitEditorContainer;
