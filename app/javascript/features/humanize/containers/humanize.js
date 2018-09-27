import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import HumanizeExpressionTree from 'features/humanize/containers/expression_tree';
import HumanizeOperand from 'features/humanize/containers/operand';
import HumanizePeriod from 'features/humanize/containers/period';

const TYPE_MAP = {
  expressionTree: HumanizeExpressionTree,
  operand: HumanizeOperand,
  period: HumanizePeriod,
};

const HUMANIZEABLE_TYPES = Object.keys(TYPE_MAP);

const propTypes = {
  type: PropTypes.oneOf(HUMANIZEABLE_TYPES).isRequired,
  value: MobxTypes.objectOrObservableObject.isRequired,
};

@observer
class Humanize extends Component {
  static propTypes = propTypes;

  render () {
    const { type, value, } = this.props;
    const Humanizer = TYPE_MAP[type];

    return <Humanizer value={value} />;
  }
}

export default Humanize;
