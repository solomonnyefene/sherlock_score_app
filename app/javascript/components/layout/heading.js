import React from 'react';
import style from './heading.scss';

const Heading = ({ children }) => (
  <div className={ style.header }>
    <h1 className={ style.title }>{ children }</h1>
  </div>
)

export default Heading;
