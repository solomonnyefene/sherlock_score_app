import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { FREQUENCIES, ALL_COMPARISON_MODES, } from 'features/filters/constants/index';
import HumanizeEventOperand from 'features/humanize/components/event_operand';

const stores = {
  eventsStore: 'eventsStore',
};

@injectStores(stores)
@observer
class HumanizeEventOperandContainer extends Component {
  static propTypes = {
    eventsStore: MobxTypes.observableObject.isRequired,
    value: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {

  };

  render () {
    const { value, eventsStore } = this.props;
    const event = eventsStore.events.get(value.event)

    return (
      <HumanizeEventOperand
        event={event.name}
        negate={value.negate}
        frequencyOccurrence={value.frequencyOccurrence}
        frequencies={FREQUENCIES}
        frequencyValue={value.frequencyValue}
      />
    );
  }
}

export default HumanizeEventOperandContainer;
