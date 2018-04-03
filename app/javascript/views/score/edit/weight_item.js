import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Slider from 'components/slider';

const MIN_WEIGHT = 0;
const MAX_WEIGHT = 10;
const SLIDER_STEP = .0001;
const TRACK_LABELS = [
  'Slightly important',
  'Very important'
];

class WeightItem extends Component {
  static propTypes = {
    event: PropTypes.object.isRequired,
    config: PropTypes.object.isRequired
  };

  render () {
    const { config, event } = this.props;
    const eventWeight = config.findByEvent(event);
    const weight = eventWeight ? eventWeight.get('weight') : 0;

    return (
      <Slider
        key={event.get('id')}
        min={MIN_WEIGHT}
        max={MAX_WEIGHT}
        step={SLIDER_STEP}
        value={weight}
        name={event.get('name')}
        onChange={newWeight => config.weigh(event, newWeight)}
        afterUpdate={newWeight => {
          analytics.track('Event weighted', {
            "Event name": event.get('name'),
            "Event weight": parseInt(newWeight)
          });
        }}
        trackLabels={TRACK_LABELS}
      />
    );
  }
}

export default WeightItem;
