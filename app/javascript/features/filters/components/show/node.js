import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop } from 'lodash';
import Icon from 'components/core/icon';
import Overlay from 'components/core/overlay';
import NodeTypeSelector from 'features/filters/containers/edit/node_type_selector';
import ErrorList from 'features/filters/components/error_list';
import EditModal from 'features/filters/containers/edit/modal';

import styles from 'features/filters/components/show/node.scss';

@observer
class Node extends Component {
  static propTypes = {
    editable: PropTypes.bool,
    isNestable: PropTypes.bool,
    node: MobxTypes.observableObject.isRequired,
    clone: MobxTypes.observableObject.isRequired,
    text: PropTypes.oneOfType([
      PropTypes.string, PropTypes.func, PropTypes.element,
    ]).isRequired,
    dateRangeText: PropTypes.oneOfType([
      PropTypes.string, PropTypes.func, PropTypes.element,
    ]).isRequired,
    onRemove: PropTypes.func,
    onSave: PropTypes.func,
    errors: PropTypes.arrayOf(PropTypes.string).isRequired,
    showDateRange: PropTypes.bool.isRequired,
    options: PropTypes.shape({
      allowDelete: PropTypes.bool.isRequired,
      dateRanges: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })),
    }).isRequired,
  };

  static defaultProps = {
    editable: false,
    isNestable: false,
    onRemove: noop,
    onSave: noop,
  };

  state = {
    editing: false,
  };

  _onEdit = () => {
    const { editable, } = this.props;

    if (editable) {
      this.setState({ editing: true, });
    }
  };

  _onSave = clone => {
    const { onSave } = this.props;

    this.setState({ editing: false, }, () => onSave(clone));
  };

  _onCancel = () => {
    this.setState({ editing: false, });
  };

  _renderActions () {
    const { editable, onRemove, options: { allowDelete } } = this.props;
    const ACTIONS = [
      {
        shouldRender: editable,
        render: () => (
          <a key="edit" onClick={this._onEdit}>
            <Icon
              className={styles.action}
              icon={Icon.COG}
            />
          </a>
        )
      },
      {
        shouldRender: editable && allowDelete,
        render: () => (
          <a key="trash" onClick={onRemove}>
            <Icon
              className={styles.action}
              icon={Icon.REMOVE}
            />
          </a>
        )
      },
    ];

    return ACTIONS.map(action => {
      if (action.shouldRender) {
        return action.render();
      }
    });
  }

  _renderSummaryText () {
    const { dateRangeText, showDateRange, text, } = this.props;

    return <span>{text} {showDateRange && dateRangeText}</span>;
  }

  _renderSummary () {
    const { editable } = this.props;

    return (
      <div className={styles.humanize}>
        {this._renderSummaryText()}
        {editable && this._renderActions()}
      </div>
    );
  }

  _renderEditor () {
    const { clone, options } = this.props;

    return (
      <div>
        <Overlay type="fixed" onClick={this._onCancel} className={styles.overlay} />
        <div className={styles.edit}>
          <EditModal
            node={clone}
            onSave={() => this._onSave(clone)}
            onCancel={this._onCancel}
          />
        </div>
      </div>
    );
  }

  render() {
    const { errors } = this.props;
    const { editing } = this.state;

    return (
      <div className={styles.container}>
        {this._renderSummary()}
        {editing && this._renderEditor()}
        {!!errors.length && <ErrorList errors={errors} />}
      </div>
    );
  }
}

export default Node;
