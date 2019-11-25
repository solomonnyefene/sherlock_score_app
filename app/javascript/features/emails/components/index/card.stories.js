import React from 'react';
import { boolean } from '@storybook/addon-knobs';
import Card from './card';

export const EmailIndexCard = () => (
  <Card
    name="Activation 80% Sales"
    id="1"
    live={boolean('Live', false)}
    sent={488}
    opened={0.45}
    clicked={null}
    replied={0.1}
  >
    Children
  </Card>
);

export default {
  title: 'System|Molecules'
};
