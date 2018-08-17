import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import EditFilter from 'views/filters/edit';
import Notice from 'components/core/notice';
import Filters from 'models/filters';
import PreviewFilter from 'views/filters/preview';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class ConditionsContainer extends Component {
  static propTypes = {
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    segment: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    product: PropTypes.object.isRequired,
  };

  // TODO: Remove when filters are in MobX
  _handleChange = node => {
    const { product } = this.context;
    const { segment } = this.props;
    const rootNode = node.getRootNode();

    if (rootNode.isValid()) {
      segment.set({ filter_definition: rootNode.toJSON() });
      this._filter = Filters.parse(segment.filter_definition, product)
    }
  }

  render () {
    const { segment, scoresStore } = this.props;
    const { product } = this.context;
    const score = scoresStore.currentScore;

    if (!this._filter) {
      this._filter = Filters.parse(segment.filter_definition, product);
    }

    return (
      <div>
        {!this._filter.isValid && (
          <Notice type="error" message="There is an error with your conditions" />
        )}
        <EditFilter
          score={score}
          scopable={false}
          editable
          filter={this._filter}
          onChange={this._handleChange}
        />
      </div>
    );
  }
}

export default ConditionsContainer;
