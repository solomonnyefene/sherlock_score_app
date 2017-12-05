import React from 'react'
import MaterialIcon from 'material-icons-react'
import styles from './success.scss'

const Success = ({ message }) => (
  <div className={ styles.success }>
    <span className={ styles.icon }>
      <MaterialIcon icon="check_circle" size={20} />
    </span>
    <span>{ message }</span>
  </div>
)


export default Success
