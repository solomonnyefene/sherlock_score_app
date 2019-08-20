import React from 'react';
import './details.module.scss';

export default (
  <article>
    <h1>{'What Sherlock <> Appcues does'}</h1>
    <p>
      {'By connecting your Sherlock account to '}
      <a href="https://www.appcues.com/">Appcues</a>,
      you will be able to send your Sherlock scores and
      segments to Appcues - where you will be able to target
      messages and flows to users based on their Sherlock scores.
      Pretty exciting!
    </p>
    {/* @TODO add <img /> */}
    <p>
      {'To learn more about this connection, see this '}
      <a href="https://support.sherlockscore.com/en/articles/3028037-connecting-sherlock-with-appcues">doc</a>.
    </p>
  </article>  
);
