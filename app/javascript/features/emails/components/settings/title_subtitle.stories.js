import React from 'react';
import { TitleSubtitle as Component } from './title_subtitle';
import { text } from '@storybook/addon-knobs';

export const EmailsTitleSubtitle = () => {
  const title = text('Title');
  const subtitle = text('Subtitle', 0.5);
  const link = text('sherlockscore.com', 10);

  return (
    <Component
      {...{
        title,
        subtitle,
        link
      }}
    />
  );
};

export default {
  title: 'System|Molecules|EmailsTitleSubtitle'
};
