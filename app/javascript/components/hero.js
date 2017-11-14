import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';

import styles from './hero.scss';

import Donut from 'components/donut.js';

export default class Hero extends Component {
  static propTypes = {
    header: PropTypes.string,
    subHeader: PropTypes.string,
    score: PropTypes.number
  };

  render () {
    const { header, subHeader, score=0, avatar=false } = this.props;

    const nameContainer = classNames( styles.nameContainer, {
      [styles.withAvatar]: avatar !== false
    });

    return (
      <div className={styles.container}>
        <div className={nameContainer}>
          {avatar !== false && (
            <div
              className={styles.avatar}
              style={{ backgroundImage: `url(${avatar})` }}
            ></div>
          )}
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
