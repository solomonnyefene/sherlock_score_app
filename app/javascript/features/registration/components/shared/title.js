import React, { Fragment } from 'react';
import map from 'lodash/map';
import isArray from 'lodash/isArray';

import './title.scss';

const renderSubtitle = subtitle => {
  return isArray(subtitle)
    ? (
      <div className="subtitles">
        { 
          map(subtitle, (text, index) => (
            <h3 key={index}>
              { text }
            </h3>
          ))
        }
      </div>
    )
    : <h2>{ subtitle }</h2>;
};

export default props => (
  <Fragment>
    <h1>{ props.title }</h1>
    {
      props.subtitle && renderSubtitle(props.subtitle)
    }
  </Fragment>
);
