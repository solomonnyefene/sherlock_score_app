import React from 'react';

const Body = ({ strong = false, underlined = false, ...props }) => (
  <p
    css={{
      fontSize: 16,
      fontWeight: strong ? 'bold' : 'normal',
      lineHeight: 1.2,
      marginBottom: 10,
      marginTop: 0,
      textDecoration: underlined ? 'underline' : 'none'
    }}
    {...props}
  />
);

export default Body;
