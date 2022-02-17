import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, valuesIn } from 'lodash';
import { deepCamelizeKeys } from 'util/object';
import Node from 'features/filters/stores/models/node';
import AddCondition from 'features/filters/components/edit/add_condition';
import EditModal from 'features/filters/containers/edit/modal';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants';

import styles from 'features/filters/components/edit/add_condition.module.scss';

const stores = {
  eventsStore: 'eventsStore',
};

@injectStores(stores)
@observer
class AddConditionContainer extends Component {
  static propTypes = {
    eventsStore: MobxTypes.observableObject.isRequired,
    list: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    disabled: PropTypes.bool,
    editable: PropTypes.bool,
    onAdd: PropTypes.func,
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
    disabled: false,
    editable: true,
    onAdd: noop,
    scope: DEFAULT_SCOPE,
  };

  state = {
    node: null,
  };

  onClick = () => {
    const { list, onAdd, eventsStore } = this.props;
    const event = eventsStore.events.alphabetize[0].name;
    const node = new Node({
      type: 'event',
      negate: false,
      event,
    });

    this.setState({ node });
  };

  _handleSave = () => {
    const { list, onAdd } = this.props;
    const { node } = this.state;
    const operand = list.createFilterOperand(deepCamelizeKeys(node.toObject));

    onAdd(operand);
    this.setState({ node: null });
  };

  _handleCancel = () => {
    this.setState({ node: null });
  };

  render() {
    let { list, disabled, editable, options, scope } = this.props;
    const { node } = this.state;
    let _options = {
      ...options,
      filterTypes: [...options.filterTypes, 'account_events'],
    };
    return (
      <div className={styles.container}>
        <AddCondition
          disabled={!!node || disabled}
          editable={editable}
          isNested={list.isNested}
          isEmpty={list.isEmpty}
          onClick={this.onClick}
        />
        {!!node && (
          <EditModal
            node={node}
            onSave={this._handleSave}
            onCancel={this._handleCancel}
            options={_options}
            changeText="Add"
            scope={scope}
          />
        )}
      </div>
    );
  }
}

export default AddConditionContainer;
