import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import {
  FREQUENCIES,
  ALL_COMPARISON_MODES
} from 'features/filters/constants/index';
import HumanizeEventOperand from 'features/humanize/components/event_operand';

@observer
class HumanizeEventOperandContainer extends Component {
  static propTypes = {
    value: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {};

  render() {
    const { value, scope} = this.props;

    return (
      <HumanizeEventOperand
        event={value.event}
        negate={value.negate}
        eventType={scope === 'group'? 'Account event' : this.props.type}
        frequencyOccurrence={value.frequencyOccurrence}
        frequencies={FREQUENCIES}
        frequencyValue={value.frequencyValue}
      />
    );
  }
}

export default HumanizeEventOperandContainer;
