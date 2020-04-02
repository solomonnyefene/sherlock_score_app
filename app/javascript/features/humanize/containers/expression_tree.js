import HumanizeOperand from 'features/humanize/containers/operand';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { AND, OPERATORS } from 'features/filters/constants/index';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

@observer
class HumanizeExpressionTree extends Component {
  static propTypes = {
    value: MobxTypes.objectOrObservableObject.isRequired,
    scope: PropTypes.oneOf(['user', 'group']),
  };

  static defaultProps = {
    scope: 'user',
  };

  renderOperator() {
    const { value } = this.props;

    return OPERATORS[value.type] || AND;
  }

  render() {
    const { value, scope } = this.props;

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
            {operand.isList ? (
              <HumanizeExpressionTree value={operand} scope={scope} />
            ) : (
              <HumanizeOperand value={operand} scope={scope} />
            )}
            {index < value.operands.length - 1 && `${operator} `}
          </span>
        ))}
      </span>
    );
  }
}

export default HumanizeExpressionTree;
