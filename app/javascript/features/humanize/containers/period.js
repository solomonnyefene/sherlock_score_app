import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import moment from 'moment';
import HumanizePeriod from 'features/humanize/components/period';

const DATE_FORMAT = 'll';

@observer
class HumanizePeriodContainer extends Component {
  static propTypes = {
    value: MobxTypes.observableObject.isRequired,
  };

  _getDate() {
    const { value } = this.props;

    if (value.isInterval && value.hasDuration) {
      const [start, end] = value.intervalAsDays;

      return `${end}–${start}`;
    }

    if (value.isInterval && !value.hasDuration) {
      const [start, end] = value.interval;

      return `${moment(start).format(DATE_FORMAT)}–${moment(end).format(
        DATE_FORMAT
      )}`;
    }

    if (value.isLastXDays) {
      return value.lastXDays;
    }

    if (value.isUpcomingXDays) {
      return value.upcomingXDays;
    }

    if (value.hasDuration) {
      return value.toDays;
    }

    if (value.isEver) {
      return '';
    }

    return moment(value.date).format(DATE_FORMAT);
  }

  render() {
    const { value } = this.props;
    const { label, unit, units, suffix } = value.definition;

    return (
      <HumanizePeriod
        label={label}
        presetOnly={
          value.isPreset && !value.isLastXDays && !value.isUpcomingXDays
        }
        unit={unit}
        units={units}
        suffix={suffix}
        date={this._getDate()}
      />
    );
  }
}

export default HumanizePeriodContainer;
