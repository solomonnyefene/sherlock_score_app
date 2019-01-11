import React, { Fragment } from 'react';
import './title.scss';

export default props => (
  <Fragment>
    <h1>{ props.title }</h1>
    {
      props.subtitle && <h2>{ props.subtitle }</h2>
    }
  </Fragment>
);
