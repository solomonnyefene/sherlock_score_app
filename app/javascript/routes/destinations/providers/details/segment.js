import React from 'react';
import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Segment does'}</Title>
    <p>
      Send key data back to Segment so that it can be used in other tools you
      have connected to Segment.
    </p>
  </article>
);
