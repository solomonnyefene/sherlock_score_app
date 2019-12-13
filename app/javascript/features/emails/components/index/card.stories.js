import React from 'react';
import { boolean } from '@storybook/addon-knobs';
import Card from './card';

export const emailCardMockData = {
  name: 'Activation 80% Sales',
  id: '1',
  sent: 488,
  opened: 0.45,
  clicked: null,
  replied: 0.1
};

export const EmailIndexCard = () => (
  <Card {...emailCardMockData} live={boolean('Live', false)} />
);

export default {
  title: 'System|Molecules|EmailIndexCard'
};
