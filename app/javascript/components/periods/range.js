import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './periods.scss';

class Range extends Component {
  static propTypes = {
    definition: PropTypes.object.isRequired,
    period: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired
  };

  _setInterval (startOrEnd, e) {
    const { period, onChange } = this.props;
    const days = parseInt(e.target.value, 10) || 0;
    const daysAgo = Math.max(days, 0);

    period.setInterval({ [startOrEnd]: `-P${daysAgo}D` });
    onChange(period.getDate());
  }

  render () {
    const { period, definition: { units, suffix } } = this.props;
    const [start, end] = period.getIntervalAsDays();

    return (
      <div className={styles.field}>
        from
        <input
          className={styles.duration}
          type="number"
          onChange={e => this._setInterval('end', e)}
          value={end}
          min="0"
          max="89"
        />
        {' to '}
        <input
          className={styles.duration}
          type="number"
          onChange={e => this._setInterval('start', e)}
          value={start}
          min="1"
          max="90"
        />
        {' ' + `${units} ${suffix}`.trim()}
      </div>
    );
  }
}

export default Range;
