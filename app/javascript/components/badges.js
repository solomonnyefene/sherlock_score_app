// import Badge from 'components/badge';
import Badge from './badge'
import React from 'react';

// Public: Output multiple badge components that we use for alerts.
//
// data - An Array containing badges as an Object in the following format:
//
//        :text - A String for the badge title.
//        :type - A String for the styles accepted by the <Badge> component.
//
// Returns React.Node
export const Badges = ({ data }) => {
  if (!data) return null;

  return (
    <div
      css={{
        alignItems: 'center',
        display: 'flex'
      }}
    >
      {data.map((props, index) => (
        <Badge key={index} {...props}>
          {props.text}
        </Badge>
      ))}
    </div>
  );
};
