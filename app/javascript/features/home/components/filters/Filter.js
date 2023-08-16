import React from 'react';
import filter from 'lodash/filter';
import styles from './filters.module.scss';
import {parseEntities} from 'parse-entities'

const Filter = ({label, onClick, icon, isActive}) => {

    return(
        <div 
         onClick={onClick}
         className={`${styles.filter} ${isActive && styles.active} `}>
         {parseEntities(icon) || '👀'} {label}
        </div>
    )
}
export default React.memo(Filter);