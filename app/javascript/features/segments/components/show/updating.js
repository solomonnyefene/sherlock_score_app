import React, { Component } from 'react';
import PropTypes from 'prop-types';
import icon from 'components/icon.png';
import LoadingDots from 'components/loading_dots';

import styles from 'features/segments/components/show/updating.module.scss';

class Updating extends Component {
  render() {
    return (
      <div className={styles.container}>
        <img className={styles.icon} src={icon} />
        <h1 className={styles.headline}>Updating your segment data</h1>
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
