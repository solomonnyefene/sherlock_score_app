import React from 'react';
import Select from 'components/select';
import styles from './column_selector.scss';

const ColumnSelector = props => 
    <Select {...props} dropdownLabel='Edit columns' checkable={true} valueClass={styles.select}/>;

export default ColumnSelector;