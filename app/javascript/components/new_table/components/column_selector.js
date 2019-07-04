import React from 'react';
import Select from 'components/select';
import SelectMultilist from 'components/select_multilist';
import styles from './column_selector.module.scss';

const ColumnSelector = props => {
  const Selector = props.lists ? SelectMultilist : Select;

  return (
    <Selector
      {...props}
      checkable
      dropdownLabel="Edit columns"
      valueClass={styles.select}
    />
  );
};

export default ColumnSelector;
