import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

const propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  classes: PropTypes.shape({
    dateInput: PropTypes.string.isRequired,
  }).isRequired,
};

@observer
class StaticDate extends Component {
  static propTypes = propTypes;

  render() {
    const {
      value,
      onChange,
      disabled,
      classes,
    } = this.props;

    return (
      <input
        disabled={disabled}
        type="date"
        min="1970-01-01"
        max="2050-01-01"
        onChange={({ target, }) => onChange(target.value)}
        value={value}
        className={classes.dateInput}
      />
    );
  }
}

export default StaticDate;
