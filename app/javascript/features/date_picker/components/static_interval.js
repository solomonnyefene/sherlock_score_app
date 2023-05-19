import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import styles from './date_picker.module.scss';

const propTypes = {
  start: PropTypes.string.isRequired,
  end: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired
};

@observer
class StaticInterval extends Component {
  static propTypes = propTypes;

  handleChange = name => ({ target: { value } }) => {
    const { onChange } = this.props;

    onChange({ [name]: value });
  };

  render() {
    const { start, end, disabled } = this.props;

    return (
      <div className={styles.staticInterval}>
        <input
          data-testid="input"
          disabled={disabled}
          type="date"
          min="1970-01-01"
          max="2050-01-01"
          onChange={this.handleChange('start')}
          value={start}
        />
        <span>and</span>
        <input
          disabled={disabled}
          type="date"
          min="1970-01-01"
          max="2050-01-01"
          onChange={this.handleChange('end')}
          value={end}
        />
      </div>
    );
  }
}

export default StaticInterval;
