import React, { Component, } from 'react';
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
};

@injectStores(stores)
@observer
class NodeTypeSelector extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
  };

  onChange = type => {
    const { node, } = this.props;
    const attributes = ATTRIBUTES[type](this.props) || {};

    node.update({ type, ...attributes });
  };

  render() {
    const { node, } = this.props;

    return (
      <RadioList
        options={NODE_TYPES}
        value={node.type}
        onChange={this.onChange}
      />
    );
  }
}

export default NodeTypeSelector;
