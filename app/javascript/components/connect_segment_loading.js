import React from 'react';

import styles from './connect_segment_loading.module.scss';
import segment_thumbnail from '../../assets/images/segment_thumbnail.png';
import sherlock_thumbnail from '../../assets/images/sherlock_thumbnail.png';
import LoadingDots from 'components/loading_dots';

export default () => (
  <div className={styles.container}>
    <img src={segment_thumbnail} />
    <LoadingDots small />
    <img src={sherlock_thumbnail} />
  </div>
);
