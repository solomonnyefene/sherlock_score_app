import React from 'react';
import classNames from 'classnames';
import styles from './sidebar.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const SideBarItem = ({ checked, name }) => (
  <div key={name} className={styles.menuItem}>
    <div className={styles.checkWrapper}>
      <div className={classNames(styles.check, checked && styles.checked)}>
        <FontAwesomeIcon icon="check" />
      </div>
    </div>
    <div className={styles.title}>
      {name}
    </div>
  </div>
);

export default class Sidebar extends React.Component {
  render() {
    return (
      <div className={styles.menu}>
        <SideBarItem name="Channel" checked />
        <SideBarItem name="Trigger" />
        <SideBarItem name="Frequency" />
      </div>
    )
  }
}
  
