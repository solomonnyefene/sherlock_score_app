import React from 'react';
import Component from './email_card';
import { text } from '@storybook/addon-knobs';

export const EmailsModulesCard = () => {
  const title = text('Title', 'Increase activation rate');
  const componentText = text(
    'Text',
    "Include a helpful message to people who haven't met activation conditions"
  );
  const emoji = text('Emoji', '🚀');
  const linkLabel = text('Link label', 'Configure →');

  return (
    <Component
      {...{
        title,
        text: componentText,
        linkLabel,
        emoji
      }}
    />
  );
};

export default {
  title: 'System|Molecules|EmailModulesCard'
};
