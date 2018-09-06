import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import StaticInterval from 'features/date_picker/components/static_interval';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

@observer
class StaticIntervalContainer extends Component {
  static propTypes = propTypes;

  handleChange = (newInterval) => {
    const { period, onChange, } = this.props;

    period.setInterval(newInterval);
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;
    const [
      start, end,
    ] = period.interval;

    return (
      <StaticInterval
        disabled={disabled}
        start={start}
        end={end}
        onChange={this.handleChange}
      />
    );
  }
}

export default StaticIntervalContainer;
