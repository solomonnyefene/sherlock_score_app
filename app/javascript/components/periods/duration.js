import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Help from 'views/help';
import { pluralize } from 'util/format';
import styles from './periods.scss';

class Duration extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    max: PropTypes.number.isRequired
  };

  _setDuration (e) {
    const { max, onChange } = this.props;
    const days = parseInt(e.target.value, 10) || 0;
    const duration = Math.min(Math.max(days, 0), max);

    onChange(`-P${duration}D`);
  }

  render () {
    const { definition, period, max } = this.props;
    const { unit, units, suffix, tooltip } = definition;
    const value = period.toDays();
    const unitLabel = pluralize(value, unit, units);

    return (
      <div className={styles.field}>
        <input
          className={styles.duration}
          type="number"
          min="0"
          max={max}
          onChange={e => this._setDuration(e)}
          value={value}
        />
        {' ' + `${unitLabel} ${suffix}`.trim()}
        <Help.Tooltip direction="top" message={tooltip} />
      </div>
    );
  }
}

export default Duration;
