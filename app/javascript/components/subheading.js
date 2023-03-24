import React from 'react';

const Subheading = ({ className, ...props }) => (
  <h3 style={{fontSize: props.fontSize}} className={`text-lg leading-6  mb-3 mt-4 ${className}`} {...props} />
);

export default Subheading;
