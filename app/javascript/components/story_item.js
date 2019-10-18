import React from 'react';
import { css } from './styling';

export const StoryItem = ({ icon, ...props }) => (
  <li
    css={css`
        :before {
          content: "${icon}";
          left: -2em;
          position: absolute;
        }
      `}
    {...props}
  />
);
