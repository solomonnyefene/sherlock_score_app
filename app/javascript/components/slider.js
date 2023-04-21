import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';

import styles from './slider.module.scss';

class Slider extends Component {
  static propTypes = {
    name: PropTypes.string,
    min: PropTypes.number,
    max: PropTypes.number,
    step: PropTypes.number,
    trackLabels: PropTypes.array,
    disabled: PropTypes.bool,
    value: PropTypes.number,
    onChange: PropTypes.func,
    afterUpdate: PropTypes.func,
  };

  static defaultProps = {
    onChange: noop,
    afterUpdate: noop,
  };

  constructor({ value }) {
    super();
    this.state = { value };
  }

  _updateValue(value) {
    const { onChange } = this.props;

    this.setState({ value });
    onChange(value);
  }

  _afterUpdated(value) {
    const { afterUpdate } = this.props;
    afterUpdate(value);
  }

  // NOTE: "value" is used in props, state, and in the input handler
  render() {
    const { name, min, max, step, trackLabels } = this.props;
    const width = (this.state.value / max) * 100 + '%';

    return (
      <div className={styles.container}>
        <h3 className={styles.header}>{name}</h3>
        <input
          data-testid="input"
          className={styles.rangeInput}
          disabled={this.props.disabled}
          type="range"
          onInput={({ target: { value } }) => this._updateValue(value)}
          onBlur={({ target: { value } }) => this._afterUpdated(value)}
          min={min}
          defaultValue={this.props.value}
          max={max}
          step={step}
        />
        <div className={styles.value}>{parseInt(this.state.value)}</div>
        <div className={styles.bar}>
          <div className={styles.fill} style={{ width }} />
        </div>
        {trackLabels.map((label, index) => (
          <label key={index} className={styles.label}>
            {label}
          </label>
        ))}
      </div>
    );
  }
}

export default Slider;
