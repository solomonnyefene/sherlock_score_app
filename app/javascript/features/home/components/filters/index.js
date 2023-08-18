import React from 'react';
import styles from './filters.module.scss';
import Filter from './Filter';

const Filters = ({scope, active, filters, onFilter}) => {
    return(
        <div className={styles.container}>
            <span className={styles.filters}>FILTERS</span>
            { filters.map(({icon, channel_type, channel_name}) => {
                    return (
                      <Filter 
                        icon={icon}
                        key={channel_name}
                        label={channel_name} 
                        isActive={Boolean(active === channel_name)}
                        onClick={()=> onFilter({channel_name, channel_type})}
                      />
                    )
                })
            }
        </div>
    )
}

export default React.memo(Filters);