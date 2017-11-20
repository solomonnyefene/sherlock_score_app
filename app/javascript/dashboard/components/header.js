import React from 'react';
import style from './header.scss';
import classNames from 'classnames';

const Header = ({label, styles, children}) => (
  <header className={ classNames(styles, style.header) }>
    <h1>{label}</h1>
    {children}
  </header>
)

export default Header;
