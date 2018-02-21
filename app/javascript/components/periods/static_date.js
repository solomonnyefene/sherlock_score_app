import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import styles from './periods.scss';

class StaticDate extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired
  };

  _selectDateFromCalendar (year, month, day) {
    const date = moment([year, month, day]).format('YYYY-MM-DD');

    this._setDate(date);
  }

  _setDate (date) {
    const { onChange } = this.props;
    const min = moment().startOf('day').subtract(90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    onChange(date);
  }

  _renderInput () {
    const { period } = this.props;
    const min = moment().startOf('day').subtract(90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    return (
      <div>
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setDate(e.target.value)}
          value={period.getDate()}
          min={min}
          max={max}
        />
        <span className="validity"></span>
      </div>
    );
  }

  render () {
    return (
      <div className={styles.field}>
        {this._renderInput()}
      </div>
    );
  }
}

export default StaticDate;
