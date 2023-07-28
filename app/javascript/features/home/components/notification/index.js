import React from 'react';
import styles from './notification.module.scss';
import Avatar from 'components/avatar';
import moment from 'moment';
import { percentage, round } from 'util/format';
import Donut from 'components/donut';

import {
  Identity,
  ScoreChange,
  Percent,
} from 'components/new_table/cells';


const EMOJI_WORTHY = 0.1;

const COLORS = {
  score_change_increase:'#78BFA1',
  score_change_decrease: '#DD8181',
  action: '#5A8FDB'
}

const getAvarta = (scope, value) => {
  if(scope === 'user'){
    return  `@${value.toLowerCase().replace(/ /g, ' ')}.com`
  }
  return value
};

const emoji = (change) => {
  if (change >=  EMOJI_WORTHY && change <= 0.3) {
    return '🔥';
  }

  if (change <= EMOJI_WORTHY) {
    return '❄️';
  }
  if (change === 1) {
    return '💪';
  }
  if (change === null -EMOJI_WORTHY) {
    return '👶';
  }
return '👶'
};


const NotificationCard = ({data}) => {
  const Point = (value) => {
    if(value === 0){return 'point'};
    if(value > 0){return 'points'};
  }
  
  let _data = {...data};
  if(_data.naration.endsWith("increased by")){
    _data.alert_type = "score_change_increase"
  }
  if(_data.naration.endsWith("decresed by")){
    _data.alert_type = "score_change_decrease"
  }else{
    _data.alert_type = 'action'
  }

    return (
      <div className={styles.notification}>

         <span className={styles.emoji}>
           {emoji(_data.activation)}
          </span>

         <div className={styles.avatar}>
            <Avatar email={_data.subject} />
         </div>
         <div className={styles.description}>

            <div className={styles.moment}>
              {moment(_data.timestamp).format('MMM DD')} at &nbsp;
              {moment(_data.timestamp).format('hh:mm A')}
            </div>
           
            <div>
              <span className={styles.name}>{_data.subject}</span>
              <span>{_data.naration}</span>&nbsp;
              {
                _data.type === "action" && 
                <span  style={{color: COLORS[_data.action|| '']}}>
                  {_data.naration}
                </span>
              
              }

              {
                _data.alert_type === "score_change_increase" &&
                <span  style={{color: COLORS[_data.alert_type || '']}}>
                  {parseFloat(_data.value).toFixed(2)} 
                  &nbsp;&nbsp;{Point(parseFloat(_data.value))}&nbsp;
                  ↑
                </span>
              }
               {
                _data.alert_type === "score_change_decrease" &&
                <span  style={{color: COLORS[_data.alert_type || '']}}>
                  {parseFloat(_data.value).toFixed(2)}
                  &nbsp;&nbsp;{Point(parseFloat(_data.value))}&nbsp;
                  ↓
                </span>
              }

            </div>

         </div>
         <div className={styles.stats}>

            <div className={styles.moment}>
                Engagement: {round((_data.engagement || 0) * 100, 1)}&nbsp;&nbsp;
                <div style={{display:'inline-block', verticalAlign:'middle'}}>
                  <Donut
                  percent={round((_data.engagement || 0) * 100, 1)}
                  radius={12}
                  strokeWidth={6}
                  showNum={false}
                  />
                </div>
            </div>

            <div>
              <span style={{marginRight:'-21px'}}>Activation:</span>
              <div style={{width:'100px', display:'inline-block', verticalAlign:'middle'}}>
                <Percent value={round((_data.activation || 0) * 100, 1)} />
              </div>
            </div>

         </div>
      </div>
    )
}


export default NotificationCard;

