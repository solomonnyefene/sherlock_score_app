import React from 'react';
import { toJS, observable } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import { injectStores } from 'lib/stores';
import Filter from 'features/filters/stores/models/filter';
import Index from 'features/account_activation/components/index';

const stores = {
  activationsStore: 'activationsStore',
};

const DEFAULT_FILTER = {
  type: 'and',
  operands: [],
};

@injectStores(stores)
@observer
export default class IndexContainer extends React.Component {
  static propTypes = {
    activationsStore: MobxTypes.observableObject.isRequired,
  };

  constructor (props) {
    super(props);

    this.state = {
      activations: this.parseFilter(DEFAULT_FILTER),
    };

    this.loadActivations();
  }

  parseFilter = filter => {
    return observable(Filter.parse(toJS(filter)))
  };

  loadActivations = () => {
    const { activationsStore } = this.props;

    this.setState({ loading: true });

    return activationsStore
      .activations
      .loadActivations()
      .then(response => {
        const filter = response.length ? response : DEFAULT_FILTER;

        this.setState({
          loading: false,
          activations: this.parseFilter(filter),
        });
      });
  }

  render() {
    const {
      loading,
      activations,
    } = this.state;

    return (
      <Index
        loading={loading}
        conditions={activations}
      />
    );
  };
}
