import Button from './button_with_icon';
import React from 'react';
import { action } from '@storybook/addon-actions';
import { boolean, select, text } from '@storybook/addon-knobs';

export default { title: 'General|Button' };
export const test = () => (
  <Button
    disabled={boolean('disabled', false)}
    onClick={action('clicked')}
    text={text('text', 'click me')}
    varienty={select('varienty', [
      'danger',
      'grey',
      'outline',
      'primary',
      'second'
    ])}
  />
);
