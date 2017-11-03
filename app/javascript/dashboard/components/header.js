import React from 'react';
import style from './header.scss';

const Header = ({label}) => (
  <header className={ style.header }>
    <h1>{label}</h1>
  </header>
)

export default Header;
