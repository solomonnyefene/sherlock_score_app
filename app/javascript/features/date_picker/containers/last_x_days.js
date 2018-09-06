import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import LastXDays from 'features/date_picker/components/last_x_days';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

@observer
class LastXDaysContainer extends Component {
  static propTypes = propTypes;

  onChange = (days) => {
    const { period, onChange, } = this.props;

    period.setLastXDays(days);
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;

    return (
      <LastXDays
        disabled={disabled}
        value={period.lastXDays}
        onChange={this.onChange}
      />
    );
  }
}

export default LastXDaysContainer;
