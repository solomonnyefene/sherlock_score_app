import React from 'react';

import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Gmail does'}</Title>
    <p>
      Sherlock lets your trigger emails from your personal inbox based on
      Sherlock conditions.
    </p>
    <p>
      Emails from your personal inbox will have much higher opend and response
      rates.
    </p>
    <ul>
      <li>Trigger emails from the account owner to any user on the account</li>
      <li>Close trial accounts that are at the finish line</li>
      <li>Save mature accounts that shows signs of churn</li>
    </ul>
  </article>
);
