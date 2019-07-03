import React from 'react';
import style from './heading.module.scss';
import classNames from 'classnames';

const Heading = ({ size='medium', children }) => {
  const headerClasses = classNames(style.header, style[size]);

  return (
    <div className={ headerClasses }>
      <h1 className={ style.title }>{ children }</h1>
    </div>
  );
}

export default Heading;
