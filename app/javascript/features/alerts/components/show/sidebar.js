import React from 'react';
import classNames from 'classnames';
import map from 'lodash/map';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './sidebar.scss';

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
        {map(this.props.items, item => (
          <SideBarItem key={item.name} name={item.name} checked={item.done} />
        ))}
      </div>
    );
  }
}
  
