import React from 'react';
import SelectMultilist from 'components/select_multilist';
import styles from './column_selector.scss';

const ColumnSelector = props => (
  <SelectMultilist
    {...props}
    checkable
    dropdownLabel="Edit columns"
    valueClass={styles.select}
  />
);

export default ColumnSelector;