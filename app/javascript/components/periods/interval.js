import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import Calendar from 'components/date_picker/calendar';
import styles from './periods.scss';

const MAX = 90;

class Interval extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired
  };

  state = {
    incomplete: false
  };

  _selectDateFromCalendar (year, month, day) {
    const { incomplete } = this.state;
    const date = moment([year, month, day]).format('YYYY-MM-DD');
    const interval = incomplete ? { end: date } : { start: date, end: '' };

    this._setInterval(interval);
    this.setState({ incomplete: !incomplete });
  }

  _setInterval (interval) {
    const { period, onChange, max } = this.props;
    const [currentStart, currentEnd] = period.getInterval();
    const { start = currentStart, end = currentEnd } = interval;

    if (start <= max && end <= max) {
      onChange(`${start}/${end}`);
    }
  }

  render () {
    const { period } = this.props;
    const [start, end] = period.getInterval();
    const min = moment().startOf('day').subtract(90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    return (
      <div className={styles.field}>
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ start: e.target.value })}
          value={start}
          min={min}
          max={max}
        />
        {' and '}
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ end: e.target.value })}
          value={end}
          min={min}
          max={max}
        />
        <Calendar
          className={styles.threePanes}
          visibleMonths={3}
          onSelectDate={this._selectDateFromCalendar.bind(this)}
          minDate={moment(min)}
          maxDate={moment(max)}
          startDate={start}
          endDate={end}
          selectedStartDate={start}
          selectedEndDate={end}
          highlightStartDate
          isChoosingDateRange={this.state.incomplete}
        />
      </div>
    );
  }
}

export default Interval;
