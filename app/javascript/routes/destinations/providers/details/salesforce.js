import React from 'react';

import Salesforce1 from '../../../../../assets/images/connection_salesforce_1.png';
import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Salesforce does'}</Title>
    <p>
      With this integration, you can send the following Sherlock data to
      Salesforce:
    </p>
    <ul>
      <li>
        <strong>{'User Engagement scores: '}</strong>
        All integrations will update all user scores in the integrated tool.
      </li>
      <li>
        <strong>{'Account Engagement scores: '}</strong>
        With some of the integrations (Salesforce, Segment, Intercom), you can
        also pass account scores.
      </li>
      <li>
        <strong>{'User/Account Segment presence: '}</strong>
        All integrations will add the Sherlock segments to which a user belongs
        to user profiles. For example, if a user is in the Most Engaged segment
        in Sherlock, that user will be tagged with that segment in integrated
        tool.
      </li>
      <li>
        <strong>{'User/Account Activation rate: '}</strong>
        Get the current Activation rate of any user/account in these other
        tools.
      </li>
      <li>
        <strong>{'User/Account Adoption rate: '}</strong>
        For each user/account you will get the adoption rate over the engagement
        period as well as the adoption rate for the entire life of the
        user/account.
      </li>
      <li>
        <strong>{'User/Account Last active: '}</strong>
        We send a user and account's last active date.
      </li>
    </ul>
    <figure>
      <img src={Salesforce1} />
    </figure>
    <p>
      {'To learn how to configure this connection, see this '}
      <a href="https://support.sherlockscore.com/en/articles/3028036-connecting-to-salesforce">
        doc
      </a>
      .
    </p>
  </article>
);
