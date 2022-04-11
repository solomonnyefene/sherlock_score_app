import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import curry from 'lodash/curry';
import startsWith from 'lodash/startsWith';

import api from 'api';
import GroupTraitEditor from 'features/filters/components/edit/group_trait_editor';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';

const stores = {
  traitsStore: 'traitsStore',
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class GroupTraitEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  _handleUpdate = (key, { value }) => {
    const { filter } = this.props;

    filter.update({ [key]: value });
  };

  search = query => {
    const trait = window.encodeURIComponent(this.props.filter.property);
    const { currentScoreId } = this.props.scoresStore;
    const escapedQuery = window.encodeURIComponent(query || '');
    const url = `/app/scores/${currentScoreId}/traits/${trait}/${escapedQuery}?scope=group`;

    return api
      .get(url)
      .then(response => (response && response.results) || [], () => []);
  };

  render() {
    const { filter, traitsStore } = this.props;
    const curriedUpdate = curry(this._handleUpdate);
    const traits = traitsStore.traits.alphabetize;
    const scopedTraits = traits.filter(item => item.scope === 'group');
    const traitOptions = scopedTraits
      .filter(({ name}) => !startsWith(name, 'sherlock_'))
      .map(({ name, data_type }) => ({ value: name, label: name, data_type: data_type }));
        <ComparisonEditor getSuggestions={this.search} filter={filter} dataType={dataType} />
    const dataType= traitOptions.filter(item => item.value === filter.property)[0].data_type;
   
    return (
      <GroupTraitEditor
        traits={traitOptions}
        trait={filter.property}
        negate={filter.negate}
        onChangeTrait={curriedUpdate('property')}
        onChangeNegate={curriedUpdate('negate')}
      >
      <ComparisonEditor 
        getSuggestions={this.search} 
        filter={filter} 
        dataType={dataType} 
      />
      </GroupTraitEditor>
    );
  }
}

export default GroupTraitEditorContainer;
