import React, { Component, } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { AND, OPERATORS, } from 'features/filters/constants/index';
import HumanizeOperand from 'features/humanize/containers/operand';

const propTypes = {
  value: MobxTypes.objectOrObservableObject.isRequired,
};

@observer
class HumanizeExpressionTree extends Component {
  static propTypes = propTypes;

  renderOperator () {
    const { value, } = this.props;

    return OPERATORS[value.type] || AND;
  }

  render () {
    const { value, } = this.props;

    const hasManyOperands = value.isList && value.hasMany;
    let operator;

    if (value.isEmpty) {
      return '-';
    }

    if (hasManyOperands) {
      operator = this.renderOperator();
    }

    return (
      <span>
        {value.operands.map((operand, index) => (
          <span key={index}>
            {operand.isList ?
              <HumanizeExpressionTree value={operand} /> :
              <HumanizeOperand value={operand} />
            }
            {index < value.operands.length - 1 && `${operator} `}
          </span>
        ))}
      </span>
    );
  }
}

export default HumanizeExpressionTree;
