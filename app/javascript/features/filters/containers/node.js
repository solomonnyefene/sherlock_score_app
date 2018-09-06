import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import Humanize from 'features/humanize/containers/humanize';
import Node from 'features/filters/components/node';
import List from 'features/filters/stores/models/list';

const propTypes = {
  editable: PropTypes.bool.isRequired,
  node: MobxTypes.observableObject.isRequired,
  options: PropTypes.shape({
    allowDelete: PropTypes.bool.isRequired,
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

const MAX_DEPTH = 1;

@observer
class NodeContainer extends Component {
  static propTypes = propTypes;

  onRemove = () => {
    const { node, } = this.props;

    const list = node.parentNode;
    list.removeOperand(node);
  };

  onNest = () => {
    const { node, } = this.props;

    node.nestNode(new List({}));
  };

  render() {
    const { editable, node, options, } = this.props;
    const hasDate = node.filter.requiresDateRange;
    const text = <Humanize type="operand" value={node} />;
    const dateRangeText = hasDate ?
      <Humanize type="period" value={node.filter.dateRange} /> :
      '';

    return (
      <Node
        editable={editable}
        node={node}
        text={text}
        dateRangeText={dateRangeText}
        isNestable={node.depth <= MAX_DEPTH}
        onRemove={this.onRemove}
        onNest={this.onNest}
        errors={node.errorMessages}
        showDateRange={node.requiresDateRange}
        options={options}
      />
    );
  }
}

export default NodeContainer;
