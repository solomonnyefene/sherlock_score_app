import React from 'react';

import styles from './details.module.scss';
import Hubspot1 from '../../../../../assets/images/connection_hubspot_1.png';
import Hubspot2 from '../../../../../assets/images/connection_hubspot_2.png';

export default (
  <article className={styles.connectionDetails}>
    <h1>{'What Sherlock <> Hubspot does'}</h1>
    <p>
      {'By integrating Sherlock with Hubspot you will '}
      <strong>
        start transferring all the key Sherlock scores and metrics
        to your contact and company records in Hubspot
      </strong>
      {' as well as enable a Sherlock widget in your Hubspot CRM.'}
    </p>
    <figure>
      <img src={Hubspot1} />
      <figcaption>Sherlock metrics as properties</figcaption>
    </figure>
    <p>Having these metrics as properties will allow you to:</p>
    <ul>
      <li>Create filters and reports for Product Qualified Leads</li>
      <li>Trigger emails based on engagement, activation, or segments created in Sherlock</li>
      <li>Build workflows off key Sherlock metrics</li>
    </ul>
    <figure>
      <img src={Hubspot2} />
      <figcaption>Sherlock widget in Hubspot CRM</figcaption>
    </figure>
    <p>
      By connecting Sherlock to Hubspot, you will also automatically install the
      Sherlock widget into each company/contact record. This gives you immediate access
      to the Sherlock data and help your teams deliver the most relevant attention possible.
    </p>
    <p>
      {'Learn more about our Hubspot connection '}
      <a href="https://support.sherlockscore.com/en/articles/3249008-connecting-sherlock-to-hubspot">here</a>.
    </p>
  </article>  
);
