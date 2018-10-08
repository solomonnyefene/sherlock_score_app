import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import RollingDate from 'features/date_picker/components/rolling_date';

const MIN_DAYS_AGO = 0;

@observer
class RollingDateContainer extends Component {
  static propTypes = {
    period: MobxTypes.observableObject.isRequired,
    disabled: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
  };

  onChange = value => {
    const { period, onChange, } = this.props;
    const days = parseInt(value, 10) || MIN_DAYS_AGO;
    const bounded = Math.max(MIN_DAYS_AGO, days);

    period.update({ date: `-P${bounded}D`, });
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;
    const value = parseInt(period.toDays, 10);

    return (
      <RollingDate
        disabled={disabled}
        value={value}
        onChange={this.onChange}
      />
    );
  }
}

export default RollingDateContainer;
