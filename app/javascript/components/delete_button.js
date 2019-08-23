import React, { useState } from 'react';
import { withRouter } from 'react-router-dom';

import api from '../api';
import Body from 'components/body';

export const DeleteButton = ({ className, onComplete, text = 'Delete', url }) => {
  return (
    <button
      css={{
        backgroundColor: '#ff7c64',
        border: 0,
        borderRadius: 3,
        color: '#fff',
        padding: '10px 15px'
      }}
      className={className}
      onClick={() => {
        window.confirm('Are you sure?') &&
          api.delete(url).then(() => onComplete && onComplete())
      }}
    >
      <Body>{text}</Body>
    </button>
  );
};

export default DeleteButton;
