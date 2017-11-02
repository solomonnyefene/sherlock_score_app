import React from 'react';
import style from './button.scss';

const Button = ({children, ...props}) => (
  <a className={ style.button } {...props}>
    {children}
  </a>
)

export default Button;
