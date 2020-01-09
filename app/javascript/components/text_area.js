import React from 'react';

const TextArea = props => (
  <textarea
    css={{
      minHeight: '36px',
      border: '1px solid hsl(0,0%,80%)',
      borderRadius: '4px',
      padding: '2px 8px',
      boxSizing: 'border-box',
      resize: 'none',
      fontFamily: 'Arial'
    }}
    {...props}
  />
);

export default TextArea;
