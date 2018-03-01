import React from 'react';
import style from './header.scss';
import logo from './logo.png';

const EmptyHeader = ({ product }) => (
  <header className={style.header}>
    <nav className={style.primary}>
      <ul>
        <li className={style.logo}>
          <img src={logo} height={33} />
        </li>
        <li className={style.destinations}>
          <a href="/logout">Log out</a>
        </li>
      </ul>
    </nav>
  </header>
);

export default EmptyHeader;
