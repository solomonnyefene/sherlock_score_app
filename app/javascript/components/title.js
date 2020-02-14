import React from 'react';

const Title = ({ center = false, ...props }) => (
  <h1
    css={[
      {
        fontSize: 20,
        lineHeight: 1.2,
        marginBottom: 8,
        marginTop: 10
      },
      center && { textAlign: 'center' }
    ]}
    {...props}
  />
);

export default Title;
