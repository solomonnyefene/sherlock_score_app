import React from 'react';

const Body = ({ strong = false, underlined = false, ...props }) => (
  <p
    css={{
      fontSize: 14,
      fontWeight: strong ? 'bold' : 'normal',
      lineHeight: 1.2,
      textDecoration: underlined ? 'underline' : 'none'
    }}
    {...props}
  />
);

export default Body;
