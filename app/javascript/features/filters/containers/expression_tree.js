import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop } from 'lodash';
import { ALL } from 'features/date_picker/constants/index';
import List from 'features/filters/containers/show/list';
import Node from 'features/filters/containers/show/node';
import {
  AND,
  OR,
  DEFAULT_SCOPE,
  SCOPES
} from 'features/filters/constants/index';
import Loading from 'components/loading';

const stores = {
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore'
};

const TYPES = {
  and: List,
  or: List,
  event: Node,
  property: Node,
  score: Node,
  score_trend: Node,
  signed_up_at: Node,
  last_active: Node,
  group_trait: Node,
  count: Node,
  activation_rate: Node
};

@injectStores(stores)
@observer
class ExpressionTree extends Component {
  static propTypes = {
    editable: PropTypes.bool.isRequired,
    expressionTree: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES).isRequired,
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      allowDelete: PropTypes.bool,
      operandSteps: PropTypes.bool,
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      listTypes: PropTypes.arrayOf(PropTypes.oneOf([AND, OR])),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired
        })
      )
    }),
    onUpdate: PropTypes.func,
    operandsLimit: PropTypes.number
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
    options: {
      allowDelete: true,
      operandSteps: false,
      listTypes: [AND, OR],
      dateRanges: ALL
    },
    onUpdate: noop
  };

  componentDidMount() {
    const { eventsStore, traitsStore } = this.props;

    if (!eventsStore.events.items.length) {
      eventsStore.events.loadEvents();
    }

    if (!traitsStore.traits.items.length) {
      traitsStore.traits.loadTraits();
    }
  }

  render() {
    const {
      editable,
      expressionTree,
      options,
      eventsStore,
      traitsStore,
      scope,
      onUpdate,
      operandsLimit
    } = this.props;
    const Editor = TYPES[expressionTree.type];
    if (!eventsStore.events.items.length || !traitsStore.traits.items.length) {
      return <p>Missing events or traits.</p>;
    }

    if (eventsStore.syncing || traitsStore.syncing) {
      return <Loading />;
    }

    return (
      <Editor
        editable={editable}
        type={expressionTree.type}
        operands={expressionTree.operands}
        list={expressionTree}
        node={expressionTree}
        operandsLimit={operandsLimit}
        options={options}
        scope={scope}
        onUpdate={onUpdate}
      />
    );
  }
}

export default ExpressionTree;
