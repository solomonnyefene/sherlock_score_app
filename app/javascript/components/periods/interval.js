import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import Calendar from 'components/date_picker/calendar';
import styles from './periods.scss';

class Interval extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    max: PropTypes.string
  };

  static defaultProps = {
    max: '2050-01-01'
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
    const { period, max } = this.props;
    const [start, end] = period.getInterval();

    return (
      <div className={styles.field}>
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ start: e.target.value })}
          value={start}
          min="1970-01-01"
          max={max}
        />
        {' and '}
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ end: e.target.value })}
          value={end}
          min="1970-01-01"
          max={max}
        />
        <Calendar
          className={styles.threePanes}
          visibleMonths={3}
          onSelectDate={this._selectDateFromCalendar.bind(this)}
          minDate={moment('1970-01-01')}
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
