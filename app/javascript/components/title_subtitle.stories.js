import Component from './title_subtitle';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const EmailsTitleSubtitle = () => {
  const link = text('sherlockscore.com', 10);
  const subtitle = text('Subtitle', 0.5);
  const title = text('Title');

  return (
    <Component
      {...{
        link,
        subtitle,
        title
      }}
    />
  );
};

export default {
  title: 'System|Molecules|EmailsTitleSubtitle'
};
