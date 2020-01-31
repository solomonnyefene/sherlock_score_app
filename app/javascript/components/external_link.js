import React from 'react';
import theme from '../theme';

export const ExternalLink = ({ to, ...props }) => (
  <a
    css={{ color: theme.colors.darkText }}
    href={to}
    target="_blank"
    {...props}
  />
);
