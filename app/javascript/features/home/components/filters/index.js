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

    // let filters = [
    //     {key:'everything', label:'👀 Everything'},
    //     {key:'red_hot', label:'🔥 Red Hot'},
    //     {key:'ice_cold', label:'❄️ Ice Cold'},
    //     {key:'new_user', label:'👶 New User'},
    //     {key:'new_account', label:'🎉 New Account'},
    //     {key:'fully_activated', label:'💪 Fully Activated'},
    //     {key:'action_slack', 
    //       label:<>
    //         <span className={styles.actionIcon}><SlackIcon /> </span>
    //         <span>Action Slack</span>
    //       </>
    //     },
    //     {key:'action_hubspot', 
    //     label:<>
    //       <span className={styles.actionIcon}><HubspotIcon /> </span>
    //       <span>Action Hubspot</span>
    //      </>
    //     },
    //     {key:'action_webhook', 
    //     label:<>
    //       <span className={styles.actionIcon}><WebhookIcon /> </span>
    //       <span>Action Webhook</span>
    //      </>
    //     },
    //     {key:'action_segment', 
    //     label:<>
    //       <span ><img src={SegmentIcon} className={styles.actionIcon}/> </span>
    //       <span>Action Segment</span>
    //      </>
    //     },
    //     {key:'action_intercom', 
    //     label:<>
    //       <span className={styles.actionIcon}><IntercomIcon /> </span>
    //       <span>Action Intercom</span>
    //      </>
    //     },

    // ]

    const getFilters = () => {
        if(scope === 'group'){
            return filters.filter((filter) => filter.key !== "new_user");
        }
        return filters.filter((filter) => filter.key !== "new_account");
    }

    return(
        <div className={styles.container}>
            <span className={styles.filters}>FILTERS</span>
            {/* {
                getFilters().map(({key, label}) => {
                    return (
                      <Filter 
                        label={label} 
                        key={key}
                        onClick={()=>setFilter(key)}
                        isActive={Boolean(active === key)}
                      />
                    )
                })
            } */}

            
            {  getFilters().map(({channel_type, channel_name}) => {
                    return (
                      <Filter 
                        label={channel_name} 
                        key={channel_name}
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