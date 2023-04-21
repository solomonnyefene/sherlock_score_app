import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import styles from './toggle_menu.module.scss';

const ToggleMenu = ({ toggleMenu, menuOpen }) => (
  <button data-testid="btn" className={styles.toggleBtn} onClick={() => toggleMenu()}>
    <FontAwesomeIcon icon={menuOpen ? 'angle-left' : 'angle-right'} />
  </button>
);

export default ToggleMenu;
