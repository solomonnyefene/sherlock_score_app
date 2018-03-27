import React from 'react';
import { Link } from 'react-router-dom';
import styles from './footer.scss';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.column}>
      <ul>
        <li><a href="/how-it-works">How it works</a></li>
        <li><a href="/pricing">Pricing</a></li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li><a target="_bkank" href="https://intercom.help/sherlockscore">Documentation</a></li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li><a href="https://www.kissmetrics.com/">Space Pencil Inc. &copy; 2018</a></li>
        <li><a href="mailto:support@sherlockscore.com">Contact</a></li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li><a target="_blank" href="https://twitter.com/sherlock_score"><i className="fab fa-twitter"></i> Twitter</a></li>
        <li><a target="_blank" href="https://www.producthunt.com/upcoming/sherlock-2-0"><i className="fab fa-product-hunt"></i> Product Hunt</a></li>
      </ul>
    </div>
  </footer>
);

export default Footer;
