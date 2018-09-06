import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import EventFilter from 'features/filters/components/event_filter';

const propTypes = {
  filter: MobxTypes.observableObject.isRequired,
  showDateRange: PropTypes.bool.isRequired,
  options: PropTypes.shape({
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class EventFilterContainer extends Component {
  static propTypes = propTypes;

  setEvent = ({ value, }) => {
    const { filter, } = this.props;

    filter.update({ event: value, });
  };

  setFrequencyOccurrence = ({ value, }) => {
    const { filter, } = this.props;

    if (value === 'first_ever') {
      filter.update({
        frequencyOccurrence: 'at_least',
        frequencyValue: 1,
        firstEver: true,
      });
    } else {
      filter.update({ frequencyOccurrence: value, firstEver: false, });
    }
  };

  setFrequencyValue = (frequencyValue) => {
    const { filter, } = this.props;

    filter.update({ frequencyValue, });
  };

  toggleWithProperty = () => {
    const { filter, } = this.props;

    filter.update({ withProperty: !filter.withProperty, });
  };

  render() {
    const { filter, showDateRange, options, } = this.props;

    return (
      <EventFilter
        filter={filter}
        event={filter.event}
        frequencyOccurrence={filter.frequencyOccurrence}
        frequencyValue={filter.frequencyValue}
        withProperty={filter.withProperty}
        firstEver={filter.firstEver}
        onChangeEvent={this.setEvent}
        onChangeFrequencyOccurrence={this.setFrequencyOccurrence}
        onChangeFrequencyValue={this.setFrequencyValue}
        onChangeWithProperty={this.toggleWithProperty}
        dateRange={filter.dateRange}
        showDateRange={showDateRange}
        options={options}
      />
    );
  }
}

export default EventFilterContainer;
