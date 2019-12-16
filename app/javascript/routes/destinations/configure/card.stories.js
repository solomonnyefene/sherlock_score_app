import Component from './card';
import React from 'react';
import { boolean } from '@storybook/addon-knobs';

export const DestinationsCard = () => {
  const data = {
    email: 'user@sherlockscore.com',
    connected: boolean('Connected', false)
  };

  return <Component data={data} />;
};

export default {
  title: 'System|Molecules|DestinationsCard'
};
