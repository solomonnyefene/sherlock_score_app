import React from 'react';

import Icon from 'components/core/icon';
import styles from './empty_preview.module.scss';

const EmptyPreview = () => (
  <div className={styles.container}>
    <Icon icon={Icon.USER} size={3} />
    <span className={styles.strong}>No conditions added yet</span>
    <span>Add a condition to preview your segment</span>
  </div>
);

export default EmptyPreview;
