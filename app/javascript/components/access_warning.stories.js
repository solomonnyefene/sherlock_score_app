import Component from './access_warning';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { select, text } from '@storybook/addon-knobs';

export const AccessWarning = () => (
  <MemoryRouter>
    <div className="w-1/2 flex flex-col text-center">
      <Component
        action={text('Restricted Action', 'do this')}
        position={select('Position', ['center', 'start', 'end'], 'center')}
      >
        <a>Hover me</a>
      </Component>
      <p>This is an element that we want to hover over.</p>
    </div>
  </MemoryRouter>
);

export default {
  title: 'System|Atoms|AccessWarning',
};
