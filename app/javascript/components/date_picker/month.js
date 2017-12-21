import React from 'react';
import createReactClass from 'create-react-class'
import moment from 'moment';
import momentTz from 'moment-timezone';
import classNames from 'classnames';

const Month = createReactClass({
  getDefaultProps: function () {
    return {
      firstDayOfWeek: 0
    };
  },

  _dateIsInCurrentMonth: function (date) {
    return date.year() === this.props.year && date.month() === this.props.month;
  },

  _dateEnabled: function (date) {
    if (this.props.minDate && date < this.props.minDate) {
      return false;
    }

    if (this.props.maxDate && date > this.props.maxDate) {
      return false;
    }

    return true;
  },

  _isSelected: function (date) {
    var startDate = moment(this.props.selectedStartDate).startOf('day'),
        endDate = moment(this.props.selectedEndDate).endOf('day');

    return date >= startDate && date <= endDate;
  },

  _dateInRange: function (date) {
    var startDate, endDate;

    // Highlights all days when hovering over 'Any time' shortcut
    if (this.props.highlightAnyTimeDate) {
      return true;
    }

    startDate = moment().startOf('day');
    endDate = moment().endOf('day');

    return date >= startDate && date <= endDate;
  },

  _renderDay: function (date) {
    var day = date.day(),
        enabled = this._dateEnabled(date),
        inCurrentMonth = this._dateIsInCurrentMonth(date),
        classes = {
          'calendar-day': true,
          'calendar-is-weekend': day < 1 || day > 5,
          'calendar-not-current-month': !inCurrentMonth,
          'calendar-enabled': enabled,
          'calendar-disabled': !enabled,
          'calendar-in-range': enabled && inCurrentMonth && this._dateInRange(date),
          'calendar-selected': inCurrentMonth && this._isSelected(date)
        };

    return (
      <td key={'day-' + date.date()}
          onClick={enabled && this._clickDate.bind(this, date.year(), date.month(), date.date())}
          className={classNames(classes)}>
        {date.date()}
      </td>
    );
  },

  _renderWeek: function (date) {
    var i;
    var days = [];

    date = moment(date);

    for (i = 0; i < 7; ++i) {
      days.push(this._renderDay(date));
      date.add(1, 'day');
    }

    return (
      <tr key={'week-' + (+date)} className="calendar-week">{days}</tr>
    );
  },

  _renderWeekLegend: function (date) {
    var i;
    var days = [];

    date = moment(date);

    for (i = 0; i < 7; ++i) {
      days.push(<th key={'week-' + date.day()} className="calendar-day-legend">{date.format('dd')}</th>);
      date.add(1, 'day');
    }

    return (
      <tr>{days}</tr>
    );
  },

  _clickDate: function (year, month, day) {
    if (this.props.onSelectDate) {
      this.props.onSelectDate(year, month, day);
    }
  },

  render: function () {
    var currentDate,
        startingDate = moment([this.props.year, this.props.month]).startOf('month'),
        endingDate = moment(startingDate).endOf('month'),
        dateDiff = startingDate.day() - this.props.firstDayOfWeek,
        firstDayOfWeek = moment(startingDate).subtract(dateDiff, 'days'),
        weeks = [];

    currentDate = moment(firstDayOfWeek);
    while (currentDate <= endingDate) {
      weeks.push(this._renderWeek(currentDate));
      currentDate.add(7, 'days');
    }

    return (
      <div className="calendar-month">
        <header className="calendar-month-header">
          <h3 className="calendar-month-title">{ startingDate.format('MMMM YYYY') }</h3>
        </header>
        <table className="calendar-dates-container">
          <thead className="calendar-week-legend">
            {this._renderWeekLegend(firstDayOfWeek)}
          </thead>
          <tbody>
            {weeks}
          </tbody>
        </table>
      </div>
    );
  }
});

export default Month;
