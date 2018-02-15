import React from 'react';
import { round } from 'util/format'
import styles from './score_change.scss';

const EMOJI_WORTHY = 25

const ScoreChange = ({ cellData = {} }) => {
  if (!cellData) {
    return null
  }

  const { score, score_change, score_last_period } = cellData

  const isPositive = score > score_last_period
  const change = round(Math.abs(score_change) * 100, 1)

  const onFire = (change > EMOJI_WORTHY && isPositive) ? '🔥' : ''
  const iceCold = (change > EMOJI_WORTHY && !isPositive) ? '❄️' : ''

  const changeClass = isPositive ? styles.plus : styles.minus
  const text = `${ change }`
  const indicator = onFire + iceCold

  return (
    <div className={ styles.container }>
      <span className={changeClass}>{ text }</span>
      <span className={styles.pts}>pts</span>
      <span>{ indicator }</span>
    </div>
  );
}

export default ScoreChange;
