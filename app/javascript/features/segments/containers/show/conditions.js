import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import EditFilter from 'views/filters/edit';
import Filters from 'models/filters';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class ConditionsContainer extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  // TODO: Remove context once stores implemented
  static contextTypes = {
    product: PropTypes.object.isRequired,
  };

  render () {
    const { segmentsStore, id, scoresStore } = this.props;
    const { product } = this.context;
    const segment = segmentsStore.segments.get(id);
    const filter = Filters.parse(segment.filter_definition, product);

    return (
      <EditFilter
        score={scoresStore.currentScore}
        scopable={false}
        editable={!segment.default}
        filter={filter}
        name={segment.name}
        previewBeforeSaving
      />
    );
  }
}

export default ConditionsContainer;
