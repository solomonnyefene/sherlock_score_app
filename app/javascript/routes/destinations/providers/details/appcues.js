import React from 'react';

import Appcues1 from '../../../../../assets/images/connection_appcues_1.png';
import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Appcues does'}</Title>
    <p>
      {'By connecting your Sherlock account to '}
      <a href="https://www.appcues.com/">Appcues</a>, you will be able to send
      your Sherlock scores and segments to Appcues - where you will be able to
      target messages and flows to users based on their Sherlock scores. Pretty
      exciting!
    </p>
    <figure>
      <img src={Appcues1} />
    </figure>
    <p>
      {'To learn more about this connection, see this '}
      <a href="https://support.sherlockscore.com/en/articles/3028037-connecting-sherlock-with-appcues">
        doc
      </a>
      .
    </p>
  </article>
);
