import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Slider from 'components/slider';
import { titleize } from 'util/format';

const MIN_WEIGHT = 0;
const MAX_WEIGHT = 10;
const SLIDER_STEP = 1;
const TRACK_LABELS = ['Slightly important', 'Very important'];

class WeightItem extends Component {
  static propTypes = {
    eventId: PropTypes.string.isRequired,
    eventName: PropTypes.string.isRequired,
    weight: PropTypes.number.isRequired,
    onChange: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
  };

  _handleChange = (weight) => {
    const { eventId, eventName, onChange } = this.props;

    onChange({ eventId, eventName, weight });
  };

  render() {
    const { eventId, eventName, weight, onChange } = this.props;

    return (
      <Slider
        key={eventId}
        min={MIN_WEIGHT}
        max={MAX_WEIGHT}
        step={SLIDER_STEP}
        value={weight}
        disabled={this.props.disabled}
        name={titleize(eventName)}
        onChange={this._handleChange}
        trackLabels={TRACK_LABELS}
      />
    );
  }
}

export default WeightItem;
