import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import Calendar from 'components/date_picker/calendar';
import styles from './periods.scss';

const MAX = 90;

class Interval extends Component {
  static propTypes = {
    filterType: PropTypes.string,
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

    onChange(`${start}/${end}`);
  }

  render () {
    const { filterType, period } = this.props;
    const [start, end] = period.getInterval();
    const min = moment().startOf('day').subtract(filterType === 'signed_up_at' ? Infinity : 90, 'day').format('YYYY-MM-DD');
    const max = moment().startOf('day').format('YYYY-MM-DD');

    return (
      <div className={styles.between}>
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ start: e.target.value })}
          value={start}
          min={min}
          max={max}
        />
        <span className="validity"></span>
        <span className={styles.and}>and</span>
        <input
          className={styles.date}
          type="date"
          onChange={e => this._setInterval({ end: e.target.value })}
          value={end}
          min={min}
          max={max}
        />
        <span className="validity"></span>
      </div>
    );
  }
}

export default Interval;
