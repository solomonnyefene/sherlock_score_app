import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import Calendar from 'components/date_picker/calendar';
import styles from './periods.scss';

class StaticDate extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    max: PropTypes.string
  };

  static defaultProps = {
    max: '2050-01-01'
  };

  _selectDateFromCalendar (year, month, day) {
    const date = moment([year, month, day]).format('YYYY-MM-DD');

    this._setDate(date);
  }

  _setDate (date) {
    const { onChange, max } = this.props;

    if (date <= max) {
      onChange(date);
    }
  }

  _renderInput () {
    const { period, max } = this.props;

    return (
      <input
        className={styles.date}
        type="date"
        onChange={e => this._setDate(e.target.value)}
        value={period.getDate()}
        min="1970-01-01"
        max={max}
      />
    );
  }

  _renderCalendar () {
    const { period, max } = this.props;
    const value = period.getDate();

    return (
      <Calendar
        className={styles.onePane}
        visibleMonths={1}
        onSelectDate={this._selectDateFromCalendar.bind(this)}
        minDate={new Date('1970-01-01')}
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
