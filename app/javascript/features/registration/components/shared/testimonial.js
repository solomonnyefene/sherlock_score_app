import React from 'react';
import styles from './testimonial.module.scss';

export default ({ image, quote, author, company }) => (
  <div className={styles.quoteContainer}>
    <div
      className={styles.quoteAuthorImage}
      style={{ backgroundImage: `url(${image})` }}
    >
    </div>
    <div className={styles.quote}>
      <blockquote>{quote}</blockquote>
      <div>
        <div className={styles.quoteAuthorName}>{`${author},`}</div>
        <div className={styles.quoteAuthorCompany}>{company}</div>
      </div>
    </div>
  </div>
);
