import React from 'react';
import './details.module.scss';

export default (
  <article>
    <h1>{'What Sherlock <> Intercom does'}</h1>
    <p>
      {'By integrating Sherlock with Intercom you will '}
      <strong>
        start transfering all the key Sherlock scores and metrics
        to you user and company records in Intercom
      </strong>
      {' and be able to use a custom Sherlock widget in the '}
      <strong>Intercom Inbox</strong>.
    </p>
    <p>
      By shipping key Sherlock metrics (Engagement scores, Activation, Adoption,
      segmentation, and more) you can have these insights where you spend most of your time.
      This will make it very easy to: 
    </p>
    <ul>
      <li>See the metrics that matter at both the account and user levels</li>
      <li>Target users who are engaged or not engaged with different automated messaging</li>
      <li>Provide exceedingly relevant support right in Inbox</li>
    </ul>
    {/* @TODO add <img /> */}
    {/* @TODO add <img /> */}
    <p>
      {'You can learn more in this '}
      <a href="https://support.sherlockscore.com/en/articles/3028031-connecting-sherlock-to-intercom">post</a>.
    </p>
  </article>  
);
