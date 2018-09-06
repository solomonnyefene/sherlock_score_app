import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import EditModal from 'features/filters/components/edit/modal';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';

const stores = {
  scoresStore: 'scoresStore',
};

const EDITORS = {
  score: ComparisonEditor,
};

@injectStores(stores)
@observer
class EditModalContainer extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
  };

  static defaultProps = {
    onSave: noop,
    onCancel: noop,
  };

  render () {
    const { node, onCancel, onSave } = this.props;
    const Editor = EDITORS[node.type];

    return (
      <EditModal
        node={node}
        onCancel={onCancel}
        onSave={onSave}
        isValid={node.isValid}
      >
        <Editor filter={node.filter} />
      </EditModal>
    );
  }
}

export default EditModalContainer;
