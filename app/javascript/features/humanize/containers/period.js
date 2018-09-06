import React, { Component, } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import moment from 'moment';
import HumanizePeriod from 'features/humanize/components/period';

const propTypes = {
  value: MobxTypes.observableObject.isRequired,
};

const DATE_FORMAT = 'll';

@observer
class HumanizePeriodContainer extends Component {
  static propTypes = propTypes;

  getDate() {
    const { value, } = this.props;

    if (value.isInterval && value.hasDuration) {
      const [
        start, end,
      ] = value.intervalAsDays;

      return `from ${end}-${start}`;
    }

    if (value.isInterval && !value.hasDuration) {
      const [
        start, end,
      ] = value.interval;

      return `${moment(start).format(DATE_FORMAT)} - ${moment(end).format(DATE_FORMAT)}`;
    }

    if (value.isLastXDays) {
      return value.lastXDays;
    }

    if (value.hasDuration) {
      return value.toDays;
    }

    return moment(value.date).format(DATE_FORMAT);
  }

  render() {
    const { value, } = this.props;
    const {
      label, unit, units, suffix,
    } = value.definition;

    return (
      <HumanizePeriod
        preset={value.preset}
        usePreset={value.isPreset && !value.isLastXDays}
        label={label}
        unit={unit}
        units={units}
        suffix={suffix}
        date={this.getDate()}
      />
    );
  }
}

export default HumanizePeriodContainer;
