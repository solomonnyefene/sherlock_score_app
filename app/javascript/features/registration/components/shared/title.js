import React, { Fragment } from 'react';
import map from 'lodash/map';
import isArray from 'lodash/isArray';

import styles from './title.module.scss';

const renderSubtitle = subtitle => {
  return isArray(subtitle)
    ? (
      <div className={styles.subtitles}>
        { 
          map(subtitle, (text, index) => (
            <h3 key={index}>
              { text }
            </h3>
          ))
        }
      </div>
    )
    : <h2 className={styles.subtitle}>{ subtitle }</h2>;
};

export default props => (
  <Fragment>
    <h1 className={styles.title}>{ props.title }</h1>
    {
      props.subtitle && renderSubtitle(props.subtitle)
    }
  </Fragment>
);
