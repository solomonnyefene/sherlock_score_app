import React from 'react';

const Title = props => (
  <h1
    css={[
      {
        fontSize: 20,
        lineHeight: 1.2,
        marginBottom: 8,
        marginTop: 10
      },
      props.center && { textAlign: 'center' }
    ]}
    {...props}
  />
);

export default Title;
