import React from 'react';

const Bar = ({ width }) => (
  <div
    css={{
      backgroundColor: '#ddd',
      borderRadius: 5,
      height: 20,
      width: '100%'
    }}
  >
    <div
      css={{
        backgroundColor: '#15cbaa',
        borderRadius: 5,
        height: 20,
        width
      }}
    />
  </div>
);

export default Bar;
