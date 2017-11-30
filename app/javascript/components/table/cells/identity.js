import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';

import styles from './identity.scss';

const Identity = ({ cellData, rowData }) => (
  <Link to={`/person/${cellData}`}>
    <Avatar className={ styles.avatar } email={cellData} />
    <div className={ styles.email }>{ cellData }</div>
  </Link>
)

export default Identity;
