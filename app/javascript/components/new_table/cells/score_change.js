import React from 'react';
import { isNumber } from 'lodash';
import { round } from 'util/format';
import styles from './score_change.module.scss';

const EMOJI_WORTHY = 0.1;

const emoji = change => {
  if (change >= EMOJI_WORTHY) {
    return '🔥';
  }

  if (change <= -EMOJI_WORTHY) {
    return '❄️';
  }

  return '';
};

const ScoreChange = ({ value }) => {
  if (!isNumber(value)) {
    return '-';
  }

  return (
    <div className={styles.container}>
      <span className={value >= 0 ? styles.plus : styles.minus}>
        {round(Math.abs(value) * 100, 1)}
      </span>
      <span className={styles.pts}>pts</span>
      <span>{emoji(value)}</span>
    </div>
  );
};

export default ScoreChange;
