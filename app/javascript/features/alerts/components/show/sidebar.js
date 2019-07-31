import React, { Fragment } from 'react';
import classNames from 'classnames';
import map from 'lodash/map';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './sidebar.module.scss';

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
    const {
      showHelp,
    } = this.props;

    return (
      <Fragment>
        <div className={styles.menu}>
          {map(this.props.items, item => (
            <SideBarItem key={item.name} name={item.name} checked={item.done} />
          ))}
        </div>
        {showHelp && (
          <div className={styles.helpContainer}>
            <a
              href="https://support.sherlockscore.com/en/articles/3028039-setting-up-sherlock-alerts"
              target="_blank"
              className={styles.help}
            >
              Questions about alerts?
            </a>
          </div>
        )}
      </Fragment>
    );
  }
}
  
