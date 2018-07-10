import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Slider from 'components/slider';

const MIN_WEIGHT = 0;
const MAX_WEIGHT = 10;
const SLIDER_STEP = 1;
const TRACK_LABELS = [
  'Slightly important',
  'Very important'
];

class WeightItem extends Component {
  static propTypes = {
    event: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired
  }

  render () {
    const { event, onChange } = this.props;

    return (
      <Slider
        key={event.id}
        min={MIN_WEIGHT}
        max={MAX_WEIGHT}
        step={SLIDER_STEP}
        value={event.weight  * 10}
        name={event.name}
        onChange={newWeight => onChange(event.id, newWeight / 10)}
        afterUpdate={newWeight => {
          analytics.track('Event weighted', {
            "Event name": event.name,
            "Event weight": parseInt(newWeight)
          });
        }}
        trackLabels={TRACK_LABELS}
      />
    );
  }
}

export default WeightItem;
