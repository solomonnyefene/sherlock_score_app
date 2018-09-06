import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { ALL, } from 'features/date_picker/constants/index';
import List from 'features/filters/containers/list';
import Node from 'features/filters/containers/node';
import { AND, OR, } from 'features/filters/constants/index';

const propTypes = {
  editable: PropTypes.bool.isRequired,
  expressionTree: MobxTypes.observableObject.isRequired,
  options: PropTypes.shape({
    listTextPrefix: PropTypes.string,
    listTextSuffix: PropTypes.string,
    allowDelete: PropTypes.bool,
    listTypes: PropTypes.arrayOf(PropTypes.oneOf([
      AND, OR,
    ])),
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }),
};

const defaultProps = {
  options: {
    allowDelete: true,
    listTypes: [
      AND, OR,
    ],
    dateRanges: ALL,
  },
};

const TYPES = {
  and: List,
  or: List,
  event: Node,
  property: Node,
  score: Node,
};

@observer
class ExpressionTree extends Component {
  static propTypes = propTypes;
  static defaultProps = defaultProps;

  render() {
    const { editable, expressionTree, options, } = this.props;
    const Editor = TYPES[expressionTree.type];

    return (
      <Editor
        editable={editable}
        type={expressionTree.type}
        operands={expressionTree.operands}
        list={expressionTree}
        node={expressionTree}
        options={options}
      />
    );
  }
}

export default ExpressionTree;
