import React from 'react';
import Keycodes from 'util/keycodes';
import { noop } from 'underscore';
import Help from 'views/help';
import { pluralize } from 'util/format';
import styles from './periods.scss';

const LastXDays = ({
  filterType, definition, period, onChange = noop, onBlur = noop, onSubmit = noop,
  hideTooltip = false, max = 90
}) => {
  const value = period.getLastXDays();
  const unitLabel = pluralize(value, definition.unit, definition.units);

  const handler = e => {
    const days = Number(e.target.value);
    period.setLastXDays(Math.min(days, filterType === 'signed_up_at' ? Infinity : max));
    onChange();
  };

  const submitHandler = e => {
    if (e.keyCode === Keycodes.ENTER) {
      onSubmit();
    }
  };

  return (
    <div className={styles.field}>
      <input
        className={styles.duration}
        type="number"
        min="1"
        max={max}
        onChange={handler}
        onKeyDown={submitHandler}
        value={value}
        onBlur={onBlur}
      />
      {` ${unitLabel}`}
      {!hideTooltip && <Help.Tooltip direction="top" message={definition.tooltip} />}
    </div>
  );
};

export default LastXDays;
