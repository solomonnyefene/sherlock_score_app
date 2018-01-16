import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';

import styles from './identity.scss';

const Identity = ({ cellData, rowData }) => {
  let id
  let email = cellData

  if (typeof cellData === 'object') {
    id = cellData.id
    email = cellData.email
  }

  return (
    <Link to={`/person/${id}`}>
      <Avatar className={ styles.avatar } email={email} />
      <div className={ styles.email }>{ email }</div>
    </Link>
  )
}

export default Identity;
