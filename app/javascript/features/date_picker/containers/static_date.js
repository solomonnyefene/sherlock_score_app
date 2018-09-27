import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import StaticDate from 'features/date_picker/components/static_date';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

@observer
class StaticDateContainer extends Component {
  static propTypes = propTypes;

  onChange = (date) => {
    const { period, onChange, } = this.props;

    period.update({ date, });
    onChange(period);
  };

  render() {
    const { period, disabled, } = this.props;

    return (
      <StaticDate
        disabled={disabled}
        value={period.date}
        onChange={this.onChange}
      />
    );
  }
}

export default StaticDateContainer;
