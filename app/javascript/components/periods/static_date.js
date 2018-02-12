import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import Calendar from 'components/date_picker/calendar';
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

    if (date <= max && date >= min) {
      onChange(date);
    }
  }

  _renderInput () {
    const { period } = this.props;
    const min = moment().startOf('day').subtract(90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    return (
      <input
        className={styles.date}
        type="date"
        onChange={e => this._setDate(e.target.value)}
        value={period.getDate()}
        min={min}
        max={max}
      />
    );
  }

  _renderCalendar () {
    const { period } = this.props;
    const value = period.getDate();
    const min = moment().startOf('day').subtract(90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    return (
      <Calendar
        className={styles.onePane}
        visibleMonths={1}
        onSelectDate={this._selectDateFromCalendar.bind(this)}
        minDate={new Date(min)}
        maxDate={new Date(max)}
        startDate={value}
        endDate={value}
        selectedStartDate={value}
        selectedEndDate={value}
        highlightStartDate
      />
    );
  }

  render () {
    return (
      <div className={styles.field}>
        {this._renderInput()}
        {this._renderCalendar()}
      </div>
    );
  }
}

export default StaticDate;
