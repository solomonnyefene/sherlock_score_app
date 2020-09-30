import React from 'react';
import Title from 'components/title';
import styles from './details.module.scss';

export default (
  <article className={styles.connectionDetails}>
    <Title>{'What Sherlock <> Pipedrive does'}</Title>
    <p>
      <span>By integrating Sherlock with Pipedrive you will</span>
      <strong> start syncing all your key Sherlock scores and metrics to your People and Organization records in Pipedrive.</strong>
    </p>
    <p>
      By shipping key Sherlock metrics (Engagement scores, Activation, Adoption, segmentation, and more) you can have these insights where you spend most of your time. This will make it very easy to:
    </p>
    <ul>
      <li>See the metrics that matter at both the Organization and Person levels</li>
      <li>
        Create a Product Qualified Lead process to help your sales team focus on the right accounts
      </li>
    </ul>
    <p>To learn more about this connection, read our <a href="https://support.sherlockscore.com/en/articles/4394474-connecting-sherlock-to-pipedrive">support article</a>.</p>
  </article>
);
