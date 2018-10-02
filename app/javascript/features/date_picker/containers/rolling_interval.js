import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import RollingInterval from 'features/date_picker/components/rolling_interval';

const MIN_DAYS_AGO = {
  start: 2,
  end: 1,
};

@observer
class RollingIntervalContainer extends Component {
  static propTypes = {
    period: MobxTypes.observableObject.isRequired,
    disabled: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
  };

  onChange = (startOrEnd, value) => {
    const { period, onChange, } = this.props;
    const days = parseInt(value, 10) || MIN_DAYS_AGO[startOrEnd];
    const bounded = Math.max(MIN_DAYS_AGO[startOrEnd], days);

    period.setInterval({ [startOrEnd]: `-P${bounded}D`, });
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
