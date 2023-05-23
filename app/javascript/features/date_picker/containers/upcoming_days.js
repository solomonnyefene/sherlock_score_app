import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import UpcomingDays from 'features/date_picker/components/upcoming_days';

const MIN_DAYS_AGO = 1;

@observer
class UpcomingDaysContainer extends Component {
  static propTypes = {
    period: MobxTypes.observableObject.isRequired,
    disabled: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired
  };

  onChange = value => {
    const { period, onChange } = this.props;
    const days = parseInt(value, 10) || MIN_DAYS_AGO;
    const bounded = Math.max(MIN_DAYS_AGO, days);

    period.setUpcomingXDays(bounded)
    onChange(period);
  };

  render() {
    const { period, disabled } = this.props;
    const value = parseInt(period.upcomingXDays, 10);

    return (
      <UpcomingDays disabled={disabled} value={value} onChange={this.onChange} />
    );
  }
}

export default UpcomingDaysContainer;
