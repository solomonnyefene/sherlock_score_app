import React from 'react';
import PropTypes from 'prop-types';
import { toJS, observable } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import extend from 'lodash/extend';

import { injectStores } from 'lib/stores';
import Filter from 'features/filters/stores/models/filter';
import Index from 'features/account_activation/components/index';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES } from 'features/filters/constants';

const stores = {
  activationsStore: 'activationsStore',
};

@observer
@injectStores(stores)
export default class IndexContainer extends React.Component {
  static propTypes = {
    scope: PropTypes.oneOf(SCOPES).isRequired,
    activationsStore: MobxTypes.observableObject.isRequired,
  };

  constructor (props) {
    super(props);

    const {
      scope,
    } = props;

    this._segment = new Segment(null, extend({
      scope,
      name: 'Null segment',
    }, DEFAULT_SEGMENT));

    this.loadActivations();
  }

  parseFilter = filter => {
    return observable(Filter.parse(toJS(filter)))
  };

  loadActivations = () => {
    const { activationsStore } = this.props;

    return activationsStore
      .activations
      .loadActivations()
      .then(response => {
        // const filter = response.length ? response : DEFAULT_FILTER;

        // this.setState({
        //   activations: this.parseFilter(filter),
        // });
      });
  }

  persistActivation = () => {
    console.log('AAAAA', this._segment.filter.toObject)
  };

  render() {
    const segment = this._segment;

    return (
      <Index
        segment={segment}
        onSave={this.persistActivation}
      />
    );
  };
}
