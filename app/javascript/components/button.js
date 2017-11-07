import React from 'react';
import style from './button.scss';
import { Link } from 'react-router-dom';

const Button = ({children, to='#', ...props}) => (
  <Link to={to} className={ style.button } {...props}>
    {children}
  </Link>
)

export default Button;
