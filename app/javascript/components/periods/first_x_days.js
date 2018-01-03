import React from 'react';
import Keycodes from 'util/keycodes';
import { noop } from 'underscore';
import Help from 'views/help';
import { pluralize } from 'util/format';
import styles from './periods.scss';

const FirstXDays = ({
  definition, period, onChange = noop, onBlur = noop, onSubmit = noop,
  hideTooltip = false
}) => {
  const value = period.getFirstXDays();
  const unitLabel = pluralize(value, definition.unit, definition.units);

  const handler = e => {
    const days = Number(e.target.value);
    period.setFirstXDays(days);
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

export default FirstXDays;
