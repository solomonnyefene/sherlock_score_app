import React from 'react';

import style from './header.module.scss';
import logo from '../../../assets/images/sherlock.png';

const EmptyHeader = () => (
  <header className={style.header}>
    <nav className={style.container}>
      <div className={style.content}>
        <img src={logo} className={style.logo} />
        <a href="/logout" className={style.link}>
          Log out
        </a>
      </div>
    </nav>
  </header>
);

export default EmptyHeader;
