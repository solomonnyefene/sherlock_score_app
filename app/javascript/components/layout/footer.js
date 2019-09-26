import React from 'react';
import { Link } from 'react-router-dom';
import styles from './footer.module.scss';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.column}>
      <ul>
        <li>
          <a href="http://www.sherlockscore.com/how-it-works">How it works</a>
        </li>
        <li>
          <a href="http://www.sherlockscore.com/pricing">Pricing</a>
        </li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li>
          <a target="_blank" href="https://intercom.help/sherlockscore">
            Documentation
          </a>
        </li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li>
          <a href="https://www.spacepencil.com">
            Space Pencil Inc. &copy; 2018
          </a>
        </li>
        <li>
          <a href="mailto:support@sherlockscore.com">Contact</a>
        </li>
      </ul>
    </div>
    <div className={styles.column}>
      <ul>
        <li>
          <a target="_blank" href="https://twitter.com/sherlock_score">
            <i className="fab fa-twitter" /> Twitter
          </a>
        </li>
        <li>
          <a
            target="_blank"
            href="https://www.producthunt.com/posts/sherlock-2-0"
          >
            <i className="fab fa-product-hunt" /> Product Hunt
          </a>
        </li>
      </ul>
    </div>
  </footer>
);

export default Footer;
