import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Body from '../../../components/body';
import List from 'features/filters/containers/show/list';
import Loading from 'components/loading';
import Node from 'features/filters/containers/show/node';
import { ALL } from 'features/date_picker/constants/index';
import {
  AND,
  OR,
  DEFAULT_SCOPE,
  SCOPES,
} from 'features/filters/constants/index';
import { injectStores } from 'lib/stores';

const stores = {
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore',
};

const TYPES = {
  activation_rate: Node,
  and: List,
  count: Node,
  event: Node,
  group_trait: Node,
  last_active: Node,
  or: List,
  property: Node,
  score: Node,
  frequency: Node,
  account_events: Node,
  score_trend: Node,
  signed_up_at: Node,
};

@injectStores(stores)
@observer
class ExpressionTree extends Component {

  static propTypes = {
    editable: PropTypes.bool.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    expressionTree: MobxTypes.observableObject.isRequired,
    onOperatorChange: PropTypes.func,
    onUpdate: PropTypes.func,
    operandsLimit: PropTypes.number,
    options: PropTypes.shape({
      allowDelete: PropTypes.bool,
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.oneOf([AND, OR])),
      operandSteps: PropTypes.bool,
    }),
    scope: PropTypes.oneOf(SCOPES).isRequired,
  };

  static defaultProps = {
    onOperatorChange: noop,
    onUpdate: noop,
    options: {
      allowDelete: true,
      dateRanges: ALL,
      listTypes: [AND, OR],
      operandSteps: false,
    },
    scope: DEFAULT_SCOPE,
  };

  componentDidMount() {
    const { eventsStore, traitsStore, allEvents } = this.props;

    eventsStore.events.loadEvents({ cached: true, loadAll: allEvents });

    if (!traitsStore.traits.items.length) {
      traitsStore.traits.loadTraits();
    }
  }

  render() {
    const {
      editable,
      eventsStore,
      expressionTree,
      onOperatorChange,
      onUpdate,
      operandsLimit,
      options,
      scope,
      isEdit,
      lookback,
      traitsStore,
    } = this.props;
 
    const Editor = TYPES[expressionTree.type];
    if (!eventsStore.events.items.length || !traitsStore.traits.items.length) {
      return <Body>Missing events or traits.</Body>;
    }

    if (eventsStore.syncing || traitsStore.syncing) {
      return <Loading />;
    }

    return (
      <Editor
        editable={editable}
        list={expressionTree}
        node={expressionTree}
        onOperatorChange={onOperatorChange}
        onUpdate={onUpdate}
        operands={expressionTree.operands}
        operandsLimit={operandsLimit}
        options={options}
        scope={scope}
        lookback={lookback}
        type={expressionTree.type}
      />
    );
  }
}

export default ExpressionTree;
