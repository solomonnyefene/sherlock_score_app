import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { orderBy } from 'lodash';
import RadioList from 'components/radio_list';
import {
  NODE_TYPES,
  SCOPES,
  DEFAULT_SCOPE,
} from 'features/filters/constants/index';

const stores = {
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore',
};

const ATTRIBUTES = {
  event: ({ eventsStore }) => ({
    event: eventsStore.events.alphabetize[0].name,
  }),
  account_events: ({ eventsStore }) => ({
    account_events: eventsStore.events.alphabetize[0].name,
  }),
  score: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  score_trend: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  signed_up_at: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  count: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  last_active: ({ scoresStore }) => ({ scoreId: scoresStore.currentScoreId }),
  activation_rate: ({ scoresStore }) => ({
    scoreId: scoresStore.currentScoreId,
  }),
  frequency: ({ scoresStore }) => ({
    scoreId: scoresStore.currentScoreId,
  }),
  property: ({ traitsStore, scope }) => {
    const traits = traitsStore.traits.alphabetize.filter(
      (trait) => trait.scope === scope
    );
    const property = traits.length ? traits[0].name : null;

    return { property };
  },
  group_trait: ({ traitsStore }) => {
    const traits = traitsStore.traits.alphabetize.filter(
      (trait) => trait.scope === 'group'
    );
    const property = traits.length ? traits[0].name : null;

    return { property };
  },
};

@injectStores(stores)
@observer
class NodeTypeSelector extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.string),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    }),
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
  };

  onChange = (type) => {
    const { node } = this.props;
    const attributes = ATTRIBUTES[type](this.props) || {};

    node.update({ type, ...attributes });
  };

  _getAllowedNodeTypes() {
    let _NODE_TYPES = JSON.parse(JSON.stringify(NODE_TYPES)); // Making a deep copy of NODETYPES
    const { node, scope, traitsStore, options } = this.props;
    const traits = traitsStore.traits[scope];
    const allowedTypes =
      options.filterTypes || _NODE_TYPES.map(({ key }) => key);
    let nodeTypes = _NODE_TYPES.filter(({ key }) => allowedTypes.includes(key));

    if (!traits.length) {
      nodeTypes = nodeTypes.filter(({ key }) => key !== 'property');
    }

    nodeTypes = [...nodeTypes];

    if (scope === 'group' || !traitsStore.traits.group.length) {
      console.log('Renaming with scope', scope);
      nodeTypes = nodeTypes.filter(({ key }) => key !== 'group_trait');
      nodeTypes = nodeTypes.filter(({ key }) => key !== 'account_events');
      nodeTypes = Object.entries(nodeTypes).map(([k, v]) => {
        v.label = ['property', 'event'].includes(v.key)
          ? v.label.replace('User', 'Account')
          : v.label;
        return v;
      });
    } else {
      console.log('Renaming with scope', scope);
    }

    if (scope === 'user' && !traitsStore.traits.hasCreatedAtTrait) {
      nodeTypes = nodeTypes.filter(({ key }) => key !== 'signed_up_at');
    }

    if (scope === 'user') {
      nodeTypes = nodeTypes.filter(({ key }) => key !== 'count');
    }

    return nodeTypes;
  }

  render() {
    const { node } = this.props;
    const nodeTypes = this._getAllowedNodeTypes();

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
