import React, { useState } from 'react';
import { withRouter } from 'react-router-dom';

import api from '../api';
import Body from 'components/body';
import { css } from 'components/styling';

export const DeleteButton = ({ className, onComplete, text = 'Delete', url }) => {
  return (
    <button
      css={css`
        background-color: #ff7c64;
        border: 0;
        border-radius: 3px;
        color: #fff;
        cursor: pointer;
        padding: 10px 15px;
      `}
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
