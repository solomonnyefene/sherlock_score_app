import React from 'react';
import createReactClass from 'create-react-class'
import { times, map } from 'underscore';
import Icon from 'components/core/icon';
import Month from './month';
import moment from 'moment';
import Mixins from 'util/react_mixins';

const VISIBLE_MONTHS = 1;

const Calendar = createReactClass({
  mixins: [Mixins.PropListener],

  _propListeners: {
    startDate: '_updateStartDate',
    endDate: '_updateEndDate'
  },

  getDefaultProps: function () {
    var date = moment();

    return {
      visibleMonths: VISIBLE_MONTHS,
      startDate: date,
      endDate: date
    };
  },

  getInitialState: function () {
    return {
      startDate: moment(this.props.startDate).startOf('day'),
      endDate: moment(this.props.endDate).endOf('day')
    };
  },

  _previousMonth: function (event) {
    this._moveMonth(-1, event.shiftKey);
  },

  _nextMonth: function (event) {
    this._moveMonth(1, event.shiftKey);
  },

  _moveMonth: function (delta, moveYears) {
    var unit = moveYears ? 'year' : 'month',
        startDate = moment(this.state.startDate).add(delta, unit),
        endDate = moment(this.state.endDate).add(delta, unit);

    this._updateStartDate(startDate);
    this._updateEndDate(endDate);
  },

  _shouldDisableNextMonth: function () {
    if (!this.props.maxDate) {
      return false;
    }

    var maxDate = moment(this.props.maxDate).endOf('day');

    // Whether the beginning of the next month is after maxDate
    return moment(this.state.endDate).add(1, 'month').startOf('month').isAfter(maxDate);
  },

  _shouldDisablePreviousMonth: function () {
    if (!this.props.minDate) {
      return false;
    }

    var minDate = moment(this.props.minDate).startOf('day');

    // Whether the end of the previous month is before minDate
    return moment(this.state.startDate).subtract(1, 'month').endOf('month').isBefore(minDate);
  },

  _updateStartDate: function (date) {
    if (this.props.minDate) {
      date = moment.max(date, moment(this.props.minDate).startOf('day'));
    }

    this.setState({
      startDate: moment(date)
    });
  },

  _updateEndDate: function (date) {
    if (this.props.maxDate) {
      date = moment.min(date, moment(this.props.maxDate).endOf('day'));
    }

    this.setState({
      endDate: moment(date)
    });
  },

  _renderMonth: function (date) {
    return (
      <Month
        {...this.props}
        key={date.year() + '-' + date.month()}
        year={date.year()}
        month={date.month()}
      />
    );
  },

  _getDisplayDates () {
    const {
      visibleMonths = 1, maxDate, isChoosingDateRange, selectedStartDate,
      highlightStartDate, highlightAnyTimeDate
    } = this.props;
    const { endDate = maxDate, startDate } = this.state;

    const fromEnd =
      !selectedStartDate &&
      (!isChoosingDateRange || highlightStartDate || highlightAnyTimeDate);
    const polarity = fromEnd ? -1 : 1;
    const startingOffset = fromEnd ? (visibleMonths - 1) * polarity : 0;
    const relativeDate = fromEnd ? endDate : startDate;


    return times(visibleMonths, index => {
      const months = startingOffset + index;
      return moment(relativeDate).add({ months });
    });
  },

  render: function () {
    var dates = this._getDisplayDates();

    return (
      <div className={`calendar ${this.props.className}`}>
        <header className="calendar-header">
          <button className="calendar-month-button calendar-previous-month"
                  onClick={this._previousMonth}
                  disabled={this._shouldDisablePreviousMonth()}>
            <Icon icon={Icon.PAGE_PREV} />
          </button>
          <button className="calendar-month-button calendar-next-month"
                  onClick={this._nextMonth}
                  disabled={this._shouldDisableNextMonth()}>
            <Icon icon={Icon.PAGE_NEXT} />
          </button>
        </header>
        {map(dates, this._renderMonth)}
      </div>
    );
  }
});

export default Calendar;
