import moment from "moment";
import { isEmpty, keysIn, valuesIn } from "lodash";
const formattedFeeds = (data) => {
    let  dategroups = {};

    data.map((feed) => {
     const date = moment(feed.timestamp * 1000).format('dddd, MMM DD')
      if(isEmpty(valuesIn(dategroups))){
        dategroups = {...dategroups, [date]: [{...feed}]}
      }else{
        if(keysIn(dategroups).includes(date)){
            return dategroups = {
            ...dategroups,
            [date]: [...dategroups[date], feed]
          }
        }else{ return dategroups = { ...dategroups, [date]: [feed] }}
      }
     })
     return dategroups;
  }
  export default formattedFeeds;
