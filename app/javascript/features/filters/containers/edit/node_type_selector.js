import React, { Component, } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import RadioList from 'components/radio_list';
import { NODE_TYPES, } from 'features/filters/constants/index';

@observer
class NodeTypeSelector extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
  };

  onChange = type => {
    const { node, } = this.props;

    node.update({ type });
  };

  render() {
    const { node, } = this.props;

    return (
      <RadioList
        options={NODE_TYPES}
        value={node.type}
        onChange={this.onChange}
      />
    );
  }
}

export default NodeTypeSelector;
