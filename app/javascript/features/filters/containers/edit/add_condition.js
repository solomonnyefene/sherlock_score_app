import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import Node from 'features/filters/stores/models/node';
import AddCondition from 'features/filters/components/edit/add_condition';
import EditModal from 'features/filters/containers/edit/modal';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class AddConditionContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    list: MobxTypes.observableObject.isRequired,
    disabled: PropTypes.bool,
    editable: PropTypes.bool,
    onAdd: PropTypes.func,
  };

  static defaultProps = {
    disabled: false,
    editable: true,
    onAdd: noop,
  };

  state = {
    node: null,
  };

  onClick = () => {
    const { list, onAdd, scoresStore, } = this.props;
    const node = new Node({
      type: 'score', negate: false, scoreId: scoresStore.currentScoreId,
    });

    this.setState({ node });
  };

  onSave = () => {
    const { list, onAdd, scoresStore, } = this.props;
    const operand = list.createFilterOperand({
      type: 'score', negate: false, scoreId: scoresStore.currentScoreId,
    });

    onAdd(operand);
  }

  onCancel = () => {
    this.setState({ node: null });
  }

  render() {
    const { list, disabled, editable } = this.props;
    const { node } = this.state;

    return (
      <div>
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
            onSave={noop}
            onCancel={this.onCancel}
          />
        )}
      </div>
    );
  }
}

export default AddConditionContainer;
