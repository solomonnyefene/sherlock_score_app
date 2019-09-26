import React, { Component } from 'react';
import icon from '../../../../assets/images/sherlock_bug.png';
import LoadingDots from 'components/loading_dots';

import styles from 'features/score/components/updating.module.scss';

class Updating extends Component {
  render() {
    return (
      <div className={styles.container}>
        <img className={styles.icon} src={icon} />
        <h1 className={styles.headline}>Loading your new score</h1>
        <p className={styles.quote}>
          "It is a capital mistake to theorise in advance of the facts."
        </p>
        <p className={styles.description}>&mdash; Sherlock Holmes</p>
        <div className={styles.loading}>
          <LoadingDots />
        </div>
      </div>
    );
  }
}

export default Updating;
