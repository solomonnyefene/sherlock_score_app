import React from 'react';
import classnames from 'classnames';
import style from './button.module.scss';
import { Link } from 'react-router-dom';

const Button = ({ children, to = '#', className, ...props }) => (
  <Link to={to} className={classnames(style.button, className)} {...props}>
    {children}
  </Link>
);

export default Button;
