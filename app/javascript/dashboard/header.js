import React from 'react';
import style from './header.scss';

// Todo: We'll probably want to make this a common component rather than a dashboard specific component

const Header = ({label}) => (
  <header className={ style.header }>
    <h1>{label}</h1>
  </header>
)

export default Header;
