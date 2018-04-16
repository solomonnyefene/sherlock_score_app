import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';

import styles from './identity.scss';

const Company = ({ cellData, rowData }) => {
  let id, trackingId
  let name = cellData

  if (typeof cellData === 'object') {
    id = cellData.id
    name = cellData.name
    trackingId = cellData.trackingId
  }

  return (
    <Link to={`/account/${id}`}>
      <Avatar className={ styles.avatar } email={'@' + name + '.com'} />
      <div className={ styles.email }>{ name || trackingId }</div>
    </Link>
  )
}

export default Company;
