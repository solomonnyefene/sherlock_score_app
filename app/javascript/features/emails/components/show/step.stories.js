import React from 'react';
import { boolean } from '@storybook/addon-knobs';
import Step from './step';

export const EmailStep = () => (
  <Step
    number={1}
    title="Entry conditions"
    done={boolean('Done', false)}
    isEdit={boolean('isEdit', false)}
    preview="Preview"
  >
    Children
  </Step>
);

export default {
  title: 'System|Molecules|EmailStep'
};
