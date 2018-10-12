import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { orderBy } from 'lodash';
import RadioList from 'components/radio_list';
import { NODE_TYPES, } from 'features/filters/constants/index';

const stores = {
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore',
};

const ATTRIBUTES = {
  event: ({ eventsStore }) => ({ event: eventsStore.events.alphabetize[0].id }),
  property: ({ traitsStore }) => ({ property: traitsStore.traits.alphabetize[0].id }),
  score: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  score_trend: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  signed_up_at: ({}) => ({}),
};

@injectStores(stores)
@observer
class NodeTypeSelector extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.string),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })),
    }),
  };

  onChange = type => {
    const { node, } = this.props;
    const attributes = ATTRIBUTES[type](this.props) || {};

    node.update({ type, ...attributes });
  };

  render() {
    const { node, options } = this.props;
    const allowedTypes = options.filterTypes || NODE_TYPES.map(({ key }) => key);
    const nodeTypes = NODE_TYPES.filter(({ key }) => allowedTypes.includes(key));

    return (
      <RadioList
        options={nodeTypes}
        value={node.type}
        onChange={this.onChange}
      />
    );
  }
}

export default NodeTypeSelector;
