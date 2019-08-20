import React from 'react';

import Slack1 from '../../../../../assets/images/connection_slack_1.png';
import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Slack does'}</Title>
    <p>
      Slack is quickly becoming our central hub for all important information
      about our business. With our Slack integration, you can access important
      Sherlock data directly from Sherlock.
    </p>
    <p>By connecting Sherlock to Slack, you will:</p>
    <ul>
      <li>
        see custom notifications for User and Accounts that you've set up with
        Alerts
      </li>
      <li>
        be able to search Sherlock Users and Accounts from any Slack channel
        (use slack commands below)
      </li>
    </ul>
    <p>Sherlock alerts will notify you/your team of:</p>
    <ul>
      <li>score changes</li>
      <li>new users</li>
      <li>activation changes</li>
      <li>entering a segment</li>
      <li>custom alerts</li>
    </ul>
    <figure>
      <img src={Slack1} />
      <figcaption>Activation alert for sales</figcaption>
    </figure>
    <p>
      {'Learn more about our Slack integration '}
      <a href="https://support.sherlockscore.com/en/articles/3028033-connecting-sherlock-to-slack">
        here
      </a>
      .
    </p>
    <p>
      {'Also, here are '}
      <a href="https://www.sherlockscore.com/blog/10-product-engagement-alerts-every-saas-business-needs-today/">
        10 Product Engagement Alerts Every SaaS Business Needs
      </a>
      .
    </p>
  </article>
);
