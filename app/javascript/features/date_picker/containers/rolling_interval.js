import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import RollingInterval from 'features/date_picker/components/rolling_interval';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

@observer
class RollingIntervalContainer extends Component {
  static propTypes = propTypes;

  onChange = (startOrEnd, days) => {
    const { period, onChange, } = this.props;

    period.setInterval({ [startOrEnd]: `-P${days}D`, });
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;
    const [
      start, end,
    ] = period.intervalAsDays;

    return (
      <RollingInterval
        disabled={disabled}
        start={start}
        end={end}
        onChange={this.onChange}
      />
    );
  }
}

export default RollingIntervalContainer;
