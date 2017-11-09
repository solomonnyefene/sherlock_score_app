import PropTypes from 'prop-types';
import React, { Component } from 'react';

import styles from './hero.scss';

import Donut from 'components/donut.js';

export default class Hero extends Component {
  static propTypes = {
    header: PropTypes.string,
    subHeader: PropTypes.string,
    score: PropTypes.number
  };

  render () {
    const { header, subHeader, score=0 } = this.props;

    return (
      <div className={styles.container}>
        <div className={styles.nameContainer}>
          <h1>{header}</h1>
          <p>{subHeader}</p>
        </div>

        <div className={styles.scoreContainer}>
          <Donut percent={score} fillColor="#45c29e" textColor="#ffffff" topLabel="AVG SCORE" bottomLabel="View history" radius={70} strokeWidth={10} />
        </div>
      </div>
    );
  }
}
