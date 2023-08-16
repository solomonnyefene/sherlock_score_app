import React from 'react';
import styles from './filters.module.scss';
import Filter from './Filter';
import GroupButton from 'components/group_button';


import SlackIcon from './../../../actions/assets/slack';
import HubspotIcon from './../../../actions/assets/hubspot';
import WebhookIcon from './../../../actions/assets/webhook';
import SegmentIcon from './../../../actions/assets/segment.png';
import IntercomIcon from './../../../actions/assets/intercom';
import { faSlidersH } from '@fortawesome/pro-solid-svg-icons';
import { filter } from 'lodash';


const USER = 'user';
const PAGE_SIZE = 20;
const ACCOUNT = 'group';

const Filters = ({scope, active, filters, setFilter}) => {

    const getFilters = () => {
        if(scope === 'group'){
            return filters.filter((filter) => filter.key !== "new_user");
        }
        return filters.filter((filter) => filter.key !== "new_account");
    }
    return(
        <div className={styles.container}>
            <span className={styles.filters}>FILTERS</span>
            {  getFilters().map(({icon, channel_name}) => {
                    return (
                      <Filter 
                        icon={icon}
                        key={channel_name}
                        label={channel_name} 
                        onClick={()=>setFilter(channel_name)}
                        isActive={Boolean(active === channel_name)}
                      />
                    )
                })
            }
        </div>
    )
}

export default React.memo(Filters);