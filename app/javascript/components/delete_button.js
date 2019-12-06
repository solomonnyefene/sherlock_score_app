import React from 'react';

import api from '../api';
import { css } from 'components/styling';

export const DeleteButton = ({
  className,
  onComplete,
  text = 'Delete',
  url
}) => {
  return (
    <button
      css={css`
        font-size: 16px;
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
          api.delete(url).then(() => onComplete && onComplete());
      }}
    >
      {text}
    </button>
  );
};

export default DeleteButton;
