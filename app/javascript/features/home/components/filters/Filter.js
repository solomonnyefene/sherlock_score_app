import React from 'react';
import filter from 'lodash/filter';
import styles from './filters.module.scss';

const Filter = ({label, onClick, isActive}) => {

    return(
        <div 
         onClick={onClick}
         className={`${styles.filter} ${isActive && styles.active} `}>
          🔥 {label}
        </div>
    )
}
export default React.memo(Filter);