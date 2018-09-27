import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import RollingDate from 'features/date_picker/components/rolling_date';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

@observer
class RollingDateContainer extends Component {
  static propTypes = propTypes;

  onChange = (days) => {
    const { period, onChange, } = this.props;

    period.update({ date: `-P${days}D`, });
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;

    return (
      <RollingDate
        disabled={disabled}
        value={period.toDays}
        onChange={this.onChange}
      />
    );
  }
}

export default RollingDateContainer;
