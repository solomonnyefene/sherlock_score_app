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
    <Link to={`/user/${id}`}>
      <Avatar className={ styles.avatar } email={email} />
      <div className={ styles.email }>{ email || <i>No email trait</i> }</div>
    </Link>
  )
}

export default Identity;
