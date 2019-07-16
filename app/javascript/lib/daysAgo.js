import moment from 'moment';
moment.locale();

export default date =>
  moment(new Date())
    .subtract(date, 'days')
    .format('MMM DD');
