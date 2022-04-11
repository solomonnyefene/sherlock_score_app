import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop } from 'lodash';
import Icon from 'components/core/icon';
import NodeTypeSelector from 'features/filters/containers/edit/node_type_selector';
import ErrorList from 'features/filters/components/error_list';
import EditModal from 'features/filters/containers/edit/modal';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants';

import styles from 'features/filters/components/show/node.module.scss';

@observer
class Node extends Component {
  static propTypes = {
    editable: PropTypes.bool,
    isNestable: PropTypes.bool,
    node: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    clone: MobxTypes.observableObject.isRequired,
    text: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.func,
      PropTypes.element,
    ]).isRequired,
    dateRangeText: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.func,
      PropTypes.element,
    ]).isRequired,
    onRemove: PropTypes.func,
    onSave: PropTypes.func,
    errors: PropTypes.arrayOf(PropTypes.string).isRequired,
    showDateRange: PropTypes.bool.isRequired,
    options: PropTypes.shape({
      allowDelete: PropTypes.bool.isRequired,
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      listTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    }).isRequired,
  };

  static defaultProps = {
    editable: false,
    isNestable: false,
    onRemove: noop,
    onSave: noop,
    scope: DEFAULT_SCOPE,
  };

  state = {
    editing: false,
  };

  _onEdit = () => {
    const { editable } = this.props;

    if (editable) {
      this.setState({ editing: true });
    }
  };

  _onSave = (clone) => {
    const { onSave} = this.props;

    this.setState({ editing: false }, () => onSave(clone));
  };

  _onCancel = () => {
    this.setState({ editing: false });
  };

  _renderActions() {
    const {
      editable,
      onRemove,
      options: { allowDelete },
    } = this.props;
    const ACTIONS = [
      {
        shouldRender: editable && allowDelete,
        render: () => (
          <a key="trash" className={styles.action} onClick={onRemove}>
            X
          </a>
        ),
      },
    ];

    return ACTIONS.map((action) => {
      if (action.shouldRender) {
        return action.render();
      }
    });
  }

  _renderSummaryText() {
    const { dateRangeText, showDateRange, text, editable } = this.props;
    const handler = editable ? this._onEdit : noop;
    return (
      <span onClick={handler}>
        {text} {showDateRange && dateRangeText}
      </span>
    );
  }

  _renderSummary() {
    const { editable } = this.props;

    return (
      <div className={styles.humanize}>
        {this._renderSummaryText()}
        {editable && this._renderActions()}
      </div>
    );
  }

  _renderEditor() {
    const { node, clone, options, scope } = this.props;
    const isEditDateRange = node.filter.data_type && node.filter.data_type === "datetime"
    if(isEditDateRange ){ 
      clone.filter.update({data_type: node.filter.data_type, dateRange: node.filter.dateRange})
    }
    return (
      <EditModal
        node={clone}
        scope={scope}
        onSave={() => this._onSave(clone)}
        onCancel={this._onCancel}
        options={options}
      />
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
