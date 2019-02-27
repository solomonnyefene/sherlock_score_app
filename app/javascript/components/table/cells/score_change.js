import React from 'react';
import { isNumber } from 'lodash';
import { round } from 'util/format'
import styles from './score_change.scss';

const EMOJI_WORTHY = 0.10;

const emoji = change => {
  if (change >= EMOJI_WORTHY) {
    return '🔥';
  }

  if (change <= -EMOJI_WORTHY) {
    return '❄️';
  }

  return '';
}

const ScoreChange = ({ cellData }) => {
  if (!isNumber(cellData)) {
    return null;
  }

  return (
    <div className={styles.container}>
      <span className={cellData >= 0 ? styles.plus : styles.minus}>
        {round(Math.abs(cellData) * 100, 1)}
      </span>
      <span className={styles.pts}>pts</span>
      <span>{emoji(cellData)}</span>
    </div>
  );
}

export default ScoreChange;
