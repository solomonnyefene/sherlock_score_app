import React from 'react';
import { default as Component } from './dropdown_menu';

export const Dropdown = () => (
  <div css={{ display: 'flex', justifyContent: 'center' }}>
    <Component label="Click me to open dropdown wrapper">
      <span>Here comes the dropdown content.</span>
    </Component>
  </div>
);

export default {
  title: 'System|Atoms|Dropdown'
};
