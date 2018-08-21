import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';

const stores = {
  segmentsStore: 'segmentsStore',
  score: 'scoresStore.currentScore',
};

@injectStores(stores)
@observer
class PreviewContainer extends Component {
  static propTypes = {
    segment: MobxTypes.observableObject.isRequired,
    score: MobxTypes.observableObject.isRequired,
  };

  // TODO: Remove context once stores implemented
  static contextTypes = {
    product: PropTypes.object.isRequired,
  };

  render () {
    const { score, segment } = this.props;
    const { product } = this.context;
    const filter = Filters.parse(segment.filter_definition, product);

    return (
      <PreviewFilter
        filter={filter}
        score={score}
        scope={segment.scope}
        prefetch
      />
    );
  }
}

export default PreviewContainer;
