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

const ScoreChange = ({ cellData }) => {
  const { score_change } = cellData || {};

  if (!isNumber(score_change)) {
    return null;
  }

  return (
    <div className={styles.container}>
      <span className={score_change >= 0 ? styles.plus : styles.minus}>
        {round(Math.abs(score_change) * 100, 1)}
      </span>
      <span className={styles.pts}>pts</span>
      <span>{emoji(score_change)}</span>
    </div>
  );
};

export default ScoreChange;
