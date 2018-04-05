import PropTypes from 'prop-types';
import React, { Component } from 'react';
import moment from 'moment';
import { partition, findWhere, noop } from 'underscore';
import Period from 'models/period';
import PopupButton from 'components/core/popup_button';
import Radio from 'components/core/radio';
import SplitButton from 'components/core/split_button';
import BackboneConnections from 'higher_orders/backbone_connections';
import Duration from 'components/periods/duration';
import Interval from 'components/periods/interval';
import Range from 'components/periods/range';
import StaticDate from 'components/periods/static_date';
import LastXDays from 'components/periods/last_x_days';
import FirstXDays from 'components/periods/first_x_days';
import styles from './period_picker.scss';

const MAX_DAYS_AGO = 90;

const Preset = () => <div />;

const DATE_EDITORS = {
  exactly: Duration,
  more_than: Duration,
  less_than: Duration,
  today: Preset,
  yesterday: Preset,
  last: LastXDays,
  first: FirstXDays,
  this_month_to_date: Preset,
  range: Range,
  before: StaticDate,
  after: StaticDate,
  on: StaticDate,
  between: Interval,
  ever: Preset
};

class PeriodPicker extends Component {
  static propTypes = {
    options: PropTypes.array.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func,
    onPopupChange: PropTypes.func,
    disabled: PropTypes.bool,
    label: PropTypes.string,
    preventFutureDates: PropTypes.bool,
    filterType: PropTypes.string
  };

  static defaultProps = {
    onChange: noop,
    onPopupChange: noop
  };

  _updatePeriod (key) {
    const { options, onChange } = this.props;
    const { type, date, preset } = findWhere(options, { key });
    const newPeriod = new Period({ type, date, preset });

    onChange(newPeriod);
  }

  _setDate (date) {
    const { period, onChange } = this.props;
    const newPeriod = new Period({ ...period.toJSON(), date });

    onChange(newPeriod);
  }

  _renderOption (option) {
    const { period, preventFutureDates, filterType } = this.props;
    const { key } = period.getDefinition() || {};
    const isSelected = key === option.key;
    const DateEditor = DATE_EDITORS[option.key];
    let max = preventFutureDates ? moment().local().format('YYYY-MM-DD') : '2050-01-01';

    if (option.rolling) {
      max = filterType === 'signed_up_at' ? Infinity : MAX_DAYS_AGO;
    }

    return (
      <li key={option.key} className={styles.option}>
        <Radio
          className={styles.radio}
          name={`period_${period.cid}`}
          value={option.key}
          currentValue={key}
          onChange={newKey => this._updatePeriod(newKey)}
        >
          {option.label}
        </Radio>
        {isSelected && <DateEditor
          filterType={filterType}
          definition={option}
          period={period}
          onChange={date => this._setDate(date)}
          max={max}
          hideTooltip={false}
        />}
      </li>
    );
  }

  _renderOptions (header, options = []) {
    if (options.length) {
      return (
        <div>
          <span className={styles.header}>{header}</span>
          <ul className={styles.options}>
            {options.map(option => this._renderOption(option))}
          </ul>
        </div>
      );
    }
  }

  render () {
    const { period, options, disabled, label, onPopupChange, popupProps } = this.props;
    const [dynamic, fixed] = partition(options, 'rolling');

    return (
      <PopupButton
        className={styles.periodPicker}
        buttonClass={SplitButton}
        buttonProps={{ hideSplitValue: true }}
        title={label || period.humanize()}
        color="grey"
        disabled={disabled}
        onPopupStateChanged={onPopupChange}
        popupProps={popupProps}
        dropdowns
      >
        {this._renderOptions('Dynamic', dynamic)}
        {this._renderOptions('Fixed', fixed)}
      </PopupButton>
    );
  }
}

export default BackboneConnections([
  { propName: 'period', props: ['type', 'date', 'preset'] }
], PeriodPicker);
