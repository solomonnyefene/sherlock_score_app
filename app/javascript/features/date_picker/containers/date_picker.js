import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import DatePicker from 'features/date_picker/components/date_picker';
import { ALL } from 'features/date_picker/constants/index';

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
};

const defaultProps = {
  options: ALL,
  onChange: noop,
  disabled: false,
};

@observer
class DatePickerContainer extends Component {
  static propTypes = propTypes;
  static defaultProps = defaultProps;

  render() {
    const { options, period, onChange, disabled } = this.props;
    console.log('OPERIONS', options)
    console.log('PERIOD', period)

    return (
      <DatePicker
        disabled={disabled}
        period={period}
        options={options}
        editor={period.definition.key}
        onChange={onChange}
      />
    );
  }
}

export default DatePickerContainer;
