import React from 'react';
import styles from './notification.module.scss';
import Avatar from 'components/avatar';
import moment from 'moment';
import { Link } from 'react-router-dom';
import { percentage, round } from 'util/format';
import Donut from 'components/donut';
import SlackIcon from 'features/actions/assets/slack';
import HubspotIcon from 'features/actions/assets/hubspot';
import WebhookIcon from 'features/actions/assets/webhook';
import SegmentIcon from 'features/actions/assets/segment.png';
import IntercomIcon from 'features/actions/assets/intercom';
import {Percent} from 'components/new_table/cells';

const getAvarta = (scope, value) => {
  if(scope === 'user'){
    return  `@${value.toLowerCase().replace(/ /g, ' ')}.com`
  }
  return value
};

const emoji = (naration) => {
  if (naration.endsWith("increased by")) {
    return '🔥';
  }
  if (naration.endsWith("decreased by")) {
    return '❄️';
  }
  if (naration.endsWith("added to notion")) {
    return '👏 ';
  }
  if (naration.includes("marked as active")) {
    return '✅';
  }
  if (naration.includes("triggered the action")) {
    return '✅';
  }
  if (naration.includes("marked as inactive")) {
    return '❎';
  }
  if (naration.endsWith("user added")) {
    return '👶';
  }
  if (naration.endsWith("account added")) {
    return '🎉';
  }
  if (naration.endsWith("fully activated")) {
    return '💪';
  }

  if (naration.includes("slack")) {
    return <span style={iconStyle }><SlackIcon/></span>;
  }
  if (naration.includes("segment")) {
    return <span style={iconStyle }><SegmentIcon/></span>;
  }
  if (naration.includes("hubspot")) {
    return <span style={iconStyle }><HubspotIcon/></span>;
  }
  if (naration.includes("intercom")) {
    return <span style={iconStyle }><IntercomIcon/></span>;
  }
  if (naration.includes("webhook")) {
    return <span style={iconStyle }><WebhookIcon/></span>;
  }
return ''
};
const getColor = (naration) => {
  if(naration.endsWith("increased by")){
    return  '#78BFA1';
  }
  if(naration.endsWith("decreased by")){
    return  '#DD8181';
  }
 return '#5A8FDB';
}

 const NotificationCard = ({scope, data, scoreId}) => {
  const Point = (value) => {
    if(value === 0){return 'point'};
    if(value > 0){return 'points'};
  }
  
return (
      <div className={styles.notification}>

         <span className={styles.emojidiv}>
           {emoji(data.naration)}
          </span>

         <div className={styles.avatar}>
            <Avatar email={data.subject_name} />
         </div>
         <div className={styles.description}>
            <div className={styles.moment}>
              {moment(data.timestamp * 1000).format('MMM DD')} at &nbsp;
              {moment(data.timestamp * 1000).format('hh:mm A')}
            </div>
           
            <div>
              
               <span className={styles.name} >
                {scope === 'group'?               
                   <Link to={`/scores/${scoreId}/accounts/${data.subject_id}`}>
                    {data.subject_name || 'Unknown'}
                   </Link>   
                   :
                   data.subject_name || 'Unknown'         
                }
              </span>
              
              <span>{data.naration}&nbsp;</span>
              {
                data.naration.includes("increased by") || data.naration.includes("decreased by")?
                 <span  style={{color: getColor(data.naration)}}>
                    {data.value > 0? parseFloat(data.value).toFixed(2) : 0} &nbsp;
                    {Point(parseFloat(data.value || 0))}&nbsp;
                    {data.naration.includes("increased by")? '↑' : '↓'}
                 </span>: ''
              }
              
              {
                data.naration.endsWith("triggered the action") && 
                <span  style={{color: getColor(data.naration)}}>
                  {data.channel_name}
                </span>
              } 
               
            </div>

         </div>
         <div className={styles.stats}>

            <div className={styles.moment}>
                Engagement: {round((data.engagement || 0) * 100, 1)}&nbsp;&nbsp;
                <div style={{display:'inline-block', verticalAlign:'middle'}}>
                  <Donut
                    percent={round((data.engagement || 0) * 100, 1)}
                    radius={12}
                    strokeWidth={6}
                    showNum={false}
                  />
                </div>
            </div>

            <div>
              <span style={{marginRight:'-21px'}}>Activation:</span>
              <div style={{width:'100px', display:'inline-block', verticalAlign:'middle'}}>
                <Percent value={round((data.activation || 0) * 100, 1)} />
              </div>
            </div>

         </div>
      </div>
    )
}


export default NotificationCard;

const iconStyle = {
  width: '20px',
  display: 'inline-block',
  marginRight: '10px'
}


