import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';

import styles from './identity.scss';

const Company = ({ cellData, rowData }) => {
  let id
  let name = cellData

  if (typeof cellData === 'object') {
    id = cellData.id
    name = cellData.name
  }

  return (
    <Link to={`/account/${id}`}>
      <Avatar className={ styles.avatar } email={'@' + name + '.com'} />
      <div className={ styles.email }>{ name }</div>
    </Link>
  )
}

export default Company;
