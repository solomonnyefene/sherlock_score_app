import React from 'react';
import Card from './card';
import renderer from 'react-test-renderer';

test('Correct render', () => {
  const component = renderer.create(
    <Card
      name="Activation 80% Sales"
      id="1"
      live={boolean('Live', false)}
      sent={488}
      opened={0.45}
      clicked={null}
      replied={0.1}
    />
  );

  let tree = component.toJSON();
  expect(tree).toMatchSnapshot();
});
