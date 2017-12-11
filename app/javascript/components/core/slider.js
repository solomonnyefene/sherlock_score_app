import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import { percentage } from 'util/format';

import styles from './slider.scss';

class Slider extends Component {
  static propTypes = {
    name: PropTypes.string,
    min: PropTypes.number,
    max: PropTypes.number,
    step: PropTypes.number,
    trackLabels: PropTypes.array,
    value: PropTypes.number,
    onChange: PropTypes.func
  };

  static defaultProps = {
    onChange: noop
  };

  constructor ({ value }) {
    super();
    this.state = { value };
  }

  _updateValue (value) {
    const { onChange } = this.props;

    this.setState({ value });
    onChange(value);
  }

  // NOTE: "value" is used in props, state, and in the input handler
  render () {
    const { name, min, max, step, trackLabels } = this.props;
    const width = percentage(this.state.value / max);

    return (
      <div className={styles.container}>
        <h3 className={styles.header}>
          {name}
        </h3>
        <input
          className={styles.rangeInput}
          type="range"
          onInput={({ target: { value } }) => this._updateValue(parseInt(value, 10))}
          min={min}
          defaultValue={this.props.value}
          max={max}
          step={step}
        />
        <div className={styles.value}>{this.state.value}</div>
        <div className={styles.bar}>
          <div className={styles.fill} style={{ width }} />
        </div>
        {trackLabels.map((label, index) =>
          <label key={index} className={styles.label}>{label}</label>
        )}
      </div>
    );
  }
}

export default Slider;
