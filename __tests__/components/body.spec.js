import Body from '../../app/javascript/components/body';
import React from 'react';
import renderer from 'react-test-renderer';

describe('Body', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Body>Example</Body>).toJSON();
    expect(component).toMatchSnapshot();
  });
});
