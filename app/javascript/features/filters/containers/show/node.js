import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, isFunction } from 'lodash';
import Humanize from 'features/humanize/containers/humanize';
import Node from 'features/filters/components/show/node';
import { deepCamelizeKeys, } from 'util/object';
import { DEFAULT_SCOPE, SCOPES, } from 'features/filters/constants';
import Filter from 'features/filters/stores/models/filter';

const CONFIRMATION = 'Are you sure you want to remove this condition?';

@observer
class NodeContainer extends Component {
  static propTypes = {
    editable: PropTypes.bool.isRequired,
    node: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    options: PropTypes.shape({
      allowDelete: PropTypes.bool.isRequired,
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })),
    }).isRequired,
    onUpdate: PropTypes.func,
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
    onUpdate: noop,
  };

  _onRemove = () => {
    const { node, onUpdate } = this.props;
    const list = node.parentNode;

    if (confirm(CONFIRMATION)) {
      list.removeOperand(node);
    }

    if (onUpdate && isFunction(onUpdate)) {
      onUpdate();
    }
  };

  _onSave = clone => {
    const { node, onUpdate } = this.props;

    node.update(deepCamelizeKeys(clone.toObject));
    onUpdate(node);
  };

  render() {
    const { editable, node, options, scope, } = this.props;
    const hasDate = node.filter.requiresDateRange;
    const text = <Humanize type="operand" value={node} scope={scope} />;
    const dateRangeText = hasDate ?
      <Humanize type="period" value={node.filter.dateRange} /> :
      '';
    const clone = Filter.parse(node.toObject);

    return (
      <Node
        editable={editable}
        node={node}
        clone={clone}
        text={text}
        dateRangeText={dateRangeText}
        onRemove={this._onRemove}
        onSave={this._onSave}
        errors={node.errorMessages}
        showDateRange={node.requiresDateRange}
        options={options}
        scope={scope}
      />
    );
  }
}

export default NodeContainer;
