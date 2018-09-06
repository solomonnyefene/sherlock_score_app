import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

const propTypes = {
  start: PropTypes.string.isRequired,
  end: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  classes: PropTypes.shape({
    dateInput: PropTypes.string.isRequired,
    marginBoth: PropTypes.string.isRequired,
  }).isRequired,
};

@observer
class StaticInterval extends Component {
  static propTypes = propTypes;

  handleChange = name => ({ target: { value, }, }) => {
    const { onChange, } = this.props;

    onChange({ [name]: value, });
  };

  render() {
    const {
      start,
      end,
      disabled,
      classes,
    } = this.props;

    return (
      <div>
        <input
          disabled={disabled}
          type="date"
          min="1970-01-01"
          max="2050-01-01"
          onChange={this.handleChange('start')}
          value={start}
          className={classes.dateInput}
        />
        <span className={classes.marginBoth}>and</span>
        <input
          disabled={disabled}
          type="date"
          min="1970-01-01"
          max="2050-01-01"
          onChange={this.handleChange('end')}
          value={end}
          className={classes.dateInput}
        />
      </div>
    );
  }
}

export default StaticInterval;
