import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import Humanize from 'features/humanize/containers/humanize';
import TypeSelector from 'features/date_picker/containers/type_selector';
import LastXDays from 'features/date_picker/containers/last_x_days';
import StaticDate from 'features/date_picker/containers/static_date';
import StaticInterval from 'features/date_picker/containers/static_interval';
import RollingDate from 'features/date_picker/containers/rolling_date';
import RollingInterval from 'features/date_picker/containers/rolling_interval';
import  UpcomingXDays from 'features/date_picker/containers/upcoming_X_days'  
import styles from 'features/date_picker/components/date_picker.module.scss';

const DATE_EDITORS = {
  last: LastXDays,
  today: null,
  yesterday: null,
  this_month_to_date: null,
  range: RollingInterval,
  more_than: RollingDate,
  less_than: RollingDate,
  exactly: RollingDate,
  after: StaticDate,
  on: StaticDate,
  between: StaticInterval,
  score_lookback: null,
  ever: null,
  upcoming_x_days: UpcomingXDays
};

const propTypes = {
  period: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  editor: PropTypes.oneOf(Object.keys(DATE_EDITORS)).isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired
};

@observer
class DatePicker extends Component {
  static propTypes = propTypes;

  render() {
    const {  period, options, editor, onChange, disabled } = this.props;
    const DateEditor = DATE_EDITORS[editor];

    if (disabled) {
      return <Humanize type="period" value={period} />;
    }

    return (
      <div className={styles.container}>
        <div className={styles.type_selector}>
          <TypeSelector
            disabled={disabled}
            period={period}
            options={options}
            onChange={onChange}
          />
        </div>
        {!!DateEditor && (
          <DateEditor disabled={disabled} period={period} onChange={onChange} />
        )}
      </div>
    );
  }
}

export default DatePicker;
